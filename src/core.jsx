import React, {
  useContext,
  createContext,
  useState,
  useRef,
  useEffect,
} from "react";
import {
  Plus,
  X,
  Search,
  History as HistoryIcon,
  TriangleAlert,
  Check,
  Trash2,
  Pencil,
  BookOpen,
  ChartColumn,
  ChevronRight,
  Target,
  Bell,
  TrendingDown,
} from "lucide-react";
import {
  iso,
  filter,
  errors,
  uid,
  fmt,
  hours,
  decimal,
  sum,
  norm,
} from "./model";
import { prepare, ranges } from "./duration";
import { schedule, evidence, objective, identity } from "./learning";
import { Insights } from "./insights";
export const Context = createContext();
export const useApp = () => useContext(Context);
export function Btn({ icon: Icon, label, children, ...props }) {
  return (
    <button type="button" title={label} aria-label={label} {...props}>
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
}
export function Panel({
  title,
  icon: Icon,
  extra,
  children,
  cls = "",
  ...rest
}) {
  let { t } = useApp();
  return (
    <section data-panel={title} className={"panel " + cls} {...rest}>
      <div className="head">
        <h3>
          {Icon && <Icon />}
          {t(title)}
        </h3>
        {extra}
      </div>
      {children}
    </section>
  );
}
export function Dialog({ title, children, onDismiss }) {
  const { close: closeModal, t, touring } = useApp(),
    close = onDismiss || closeModal,
    ref = useRef();
  useEffect(() => {
    if (touring) return;
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      open={touring || undefined}
      aria-label={t(title)}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="head">
          <h2>{t(title)}</h2>
          <Btn icon={X} label={t("Close")} onClick={close} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Field({
  name,
  label,
  type = "text",
  value,
  options,
  error,
  ...props
}) {
  const { t, touring } = useApp(),
    a = { name, defaultValue: value, "aria-invalid": !!error, ...props };
  if (touring) a.autoFocus = false;
  return (
    <label>
      {t(label)}
      {options ? (
        <select {...a}>
          {options.map((v) =>
            Array.isArray(v) ? (
              <option key={v[0]} value={v[0]}>
                {v[1]}
              </option>
            ) : (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ),
          )}
        </select>
      ) : type === "textarea" ? (
        <textarea {...a} />
      ) : (
        <input type={type} {...a} />
      )}
      {error && (
        <span className="error" role="alert">
          {t(error)}
        </span>
      )}
    </label>
  );
}
export const data = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
export const choices = (db, t) => [
  ["", t("None")],
  ...db.goals.map((g) => [g.id, g.name]),
];
export function Entry({ item = {}, timer = false }) {
  const { db, save, t, today, close, show } = useApp(),
    [err, set] = useState({}),
    [rate, score] = useState(item.confidence || 0),
    [goal, link] = useState(item.goal || ""),
    lock = useRef(false);
  const [partial, choosePartial] = useState(false);
  const [detach, unlock] = useState(false),
    precise = (timer || item.ms != null) && !detach;
  const scrollToError = useRef(false);
  function report(next) {
    scrollToError.current = true;
    set(next);
  }
  useEffect(() => {
    if (!scrollToError.current) return;
    scrollToError.current = false;
    document
      .querySelector("dialog[open] [aria-invalid=true],dialog[open] .error")
      ?.scrollIntoView({ block: "center" });
  }, [err]);
  function clearError(name) {
    if (!Object.hasOwn(err, name)) return;
    set((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  }
  function checkCorrection(e) {
    const { name } = e.target;
    if (!Object.hasOwn(err, name)) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const remaining = errors(
      {
        ...fields,
        minutes: Number(fields.minutes),
        confidence: rate,
      },
      today,
    );
    if (["subject", "date", "minutes"].includes(name) && !remaining[name])
      clearError(name);
  }
  function submit(e) {
    let v = data(e),
      x = {
        ...item,
        milestone: "",
        ...v,
        subject: v.subject.trim(),
        minutes: precise ? item.ms / 60000 : Number(v.minutes),
        confidence: rate,
        id: item.id || uid(),
        created: item.created || Date.now(),
      },
      takeBreak = !!v.takeBreak;
    if (!precise) {
      delete x.ms;
      delete x.ranges;
    }
    delete x.fromTimer;
    delete x.takeBreak;
    delete x.needReview;
    delete x.left;
    delete x.longBreak;
    delete x.outcome;
    const result = prepare(x, db.sessions);
    if (result.err) return report(result.err);
    if (lock.current) return;
    if (timer && db.timer?.id !== item.timerId) {
      alert(t("This timer changed in another tab."));
      close();
      return;
    }
    if (timer && (db.timer.start || db.timer.elapsed !== item.ms))
      return report({ minutes: "This timer changed in another tab." });
    if (
      x.planId &&
      !item.id &&
      !timer &&
      db.sessions.some((y) => y.planId === x.planId)
    )
      return report({ minutes: "This plan is already logged." });
    if (
      partial &&
      v.left &&
      (!Number.isInteger(+v.left) || +v.left < 1 || +v.left > 1440)
    )
      return report({ left: "Enter 1 to 1,440 whole minutes." });
    const plans = db.plans.map((y) =>
      y.id === x.planId && v.outcome
        ? {
            ...y,
            done: v.outcome === "Completed",
            partial: v.outcome === "Partially completed",
            left: partial && v.left ? +v.left : 0,
          }
        : y,
    );
    const revisions = v.needReview
      ? schedule(db, x, today)
      : db.revisions.map((r) =>
          r.source === x.id && !r.rating
            ? { ...r, ...objective(x), type: "Revision" }
            : r,
        );
    if (new Set(revisions.map(identity)).size !== revisions.length)
      return report({
        subject: "Already scheduled. Edit the existing revision.",
      });
    lock.current = save(
      {
        ...db,
        alarms: takeBreak
          ? [
              ...db.alarms,
              {
                id: uid(),
                name: t("Break finished"),
                at: Date.now() + (v.longBreak ? 900000 : 300000),
              },
            ]
          : db.alarms,
        sessions: result.sessions,
        plans,
        revisions,
        timer: timer ? null : db.timer,
      },
      "Session saved",
    );
    if (lock.current) {
      const r = timer && db.revisions.find((r) => r.id === x.revision);
      if (r) show("recall", r);
      else close();
    }
  }
  let ms = db.goals
    .find((g) => g.id === goal)
    ?.milestones?.split("\n")
    .filter(Boolean);
  return (
    <Dialog title={item.id ? "Edit session" : "Log study"}>
      <form noValidate onSubmit={submit} onChange={checkCorrection}>
        {precise && (
          <div className="hint">
            <b>
              {t("Recorded time")} · {fmt(item.ms / 60000)}
            </b>
            {timer && item.ms < 60000 && (
              <p>{t("Short session. Save it or discard the timer?")}</p>
            )}
            <small>
              {ranges(item)
                .map(
                  ([l, h]) =>
                    new Date(l).toLocaleString(document.documentElement.lang) +
                    " – " +
                    new Date(h).toLocaleTimeString(
                      document.documentElement.lang,
                    ),
                )
                .join(" · ")}
            </small>
            {timer ? (
              <Btn
                className="outline"
                onClick={() => {
                  if (
                    confirm(t("Discard this timer?")) &&
                    db.timer?.id === item.timerId &&
                    save({ ...db, timer: null })
                  )
                    close();
                }}
              >
                {t("Discard")}
              </Btn>
            ) : (
              <Btn className="outline" onClick={() => unlock(true)}>
                {t("Replace with manual time")}
              </Btn>
            )}
            {err.minutes && (
              <p className="error" role="alert">
                {t(err.minutes)}
              </p>
            )}
          </div>
        )}
        <Field
          name="subject"
          label="Subject"
          list="subjects"
          autoFocus
          required
          value={item.subject}
          error={err.subject}
          maxLength={90}
        />
        <datalist id="subjects">
          {[...new Set(db.sessions.map((x) => x.subject))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </datalist>
        {!precise && (
          <>
            <div className="pair">
              <Field
                name="date"
                label="Study date"
                type="date"
                max={today}
                value={item.date || today}
                error={err.date}
                required
              />
              <Field
                name="minutes"
                label="Minutes"
                type="number"
                inputMode="numeric"
                value={detach ? "" : item.minutes}
                error={err.minutes}
                required
              />
            </div>
            <Field
              name="at"
              type="time"
              label="Start time (optional)"
              value={item.at}
            />
          </>
        )}
        <fieldset>
          <legend>{t("Confidence")}</legend>
          <div className="ratings">
            {[1, 2, 3, 4, 5].map((n) => (
              <Btn
                key={n}
                aria-pressed={rate === n}
                onClick={() => {
                  score(n);
                  clearError("confidence");
                }}
              >
                {n}
              </Btn>
            ))}
          </div>
          {err.confidence && (
            <div role="alert" className="error">
              {t(err.confidence)}
            </div>
          )}
        </fieldset>
        <div className="pair">
          <Field
            name="type"
            label="Activity"
            options={["Study", "New topic", "Revision", "Practice", "Test"]}
            value={item.type}
          />
          <Field
            name="goal"
            label="Linked goal"
            options={choices(db, t)}
            value={goal}
            onChange={(e) => link(e.target.value)}
          />
        </div>
        {ms?.length > 0 && (
          <Field
            key={goal}
            name="milestone"
            label="Milestone"
            value={item.milestone}
            options={[["", t("None")], ...ms.map((s) => [s, s])]}
          />
        )}
        {timer && (
          <>
            <Field
              name="accomplished"
              label="What did you complete?"
              value={item.accomplished}
            />
            <Field
              name="difficulty"
              label="Difficulty"
              options={["Normal", "Easy", "Hard"]}
            />
          </>
        )}
        {item.planId && (
          <Field
            onChange={(e) =>
              choosePartial(e.target.value === "Partially completed")
            }
            name="outcome"
            label="Task progress"
            options={[["", t("No change")], "Partially completed", "Completed"]}
          />
        )}
        {partial && (
          <Field
            name="left"
            type="number"
            min="1"
            max="1440"
            label="Minutes still needed"
            error={err.left}
          />
        )}
        {!item.revision && (
          <label className="inline">
            <input
              type="checkbox"
              name="needReview"
              defaultChecked={
                timer && !!db.plans.find((y) => y.id === item.planId)?.review
              }
            />
            {t("Schedule revision")}
          </label>
        )}
        <details open={!!item.chapter || !!item.notes || !!item.topic}>
          <summary>{t("Chapter, topic & notes")}</summary>
          <div className="pair">
            <Field name="chapter" label="Chapter" value={item.chapter} />
            <Field name="topic" label="Topic" value={item.topic} />
          </div>
          <Field
            name="notes"
            type="textarea"
            label="Notes"
            value={item.notes}
          />
        </details>
        {timer && (
          <>
            <label className="inline">
              <input
                type="checkbox"
                name="takeBreak"
                onChange={(e) => {
                  if (!e.target.checked)
                    e.target.form.longBreak.checked = false;
                }}
              />
              {t("Remind me after a 5-minute break")}
            </label>
            <label className="inline">
              <input
                type="checkbox"
                name="longBreak"
                onChange={(e) => {
                  if (e.target.checked) e.target.form.takeBreak.checked = true;
                }}
              />
              {t("Extend break to 15 minutes")}
            </label>
          </>
        )}
        <button className="primary">{t("Save session")}</button>
      </form>
    </Dialog>
  );
}
export function WeeklyForm() {
  let { db, save, close, t } = useApp(),
    [err, set] = useState("");
  return (
    <Dialog title="Weekly target">
      <form
        noValidate
        onSubmit={(e) => {
          let target = Number(data(e).target);
          if (!(target >= 0.01 && target <= 168))
            return set("Enter 0.01 to 168 hours.");
          if (save({ ...db, target }, "Target saved")) close();
        }}
      >
        <p>{t("Today and the previous six days")}</p>
        <Field
          type="number"
          step="any"
          autoFocus
          name="target"
          label="Target hours"
          error={err}
          value={db.target || ""}
        />
        <button className="primary">{t("Save target")}</button>
      </form>
    </Dialog>
  );
}
export function Row({ x }) {
  let { show, remove, t, db, locale } = useApp();
  return (
    <article className="record">
      <div>
        <strong dir="auto">{x.subject}</strong> · {fmt(x.minutes)} ·{" "}
        {x.confidence}/5
        <small>
          {new Date(x.date + "T12:00").toLocaleDateString(locale, {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}{" "}
          ·{" "}
          {[
            t(x.type || "Study"),
            x.chapter,
            x.topic,
            db.goals.find((g) => g.id === x.goal)?.name,
            x.milestone,
          ]
            .filter(Boolean)
            .join(" · ")}
        </small>
        {x.accomplished && (
          <small>
            {x.accomplished} · {t(x.difficulty)}
          </small>
        )}
        {x.notes && <small dir="auto">{x.notes}</small>}
      </div>
      <Btn icon={Pencil} label={t("Edit")} onClick={() => show("entry", x)} />
      <Btn
        icon={Trash2}
        label={t("Delete")}
        onClick={() => remove("sessions", x)}
      />
    </article>
  );
}
export function History({ search = false }) {
  const { s, show, t } = useApp(),
    [f, set] = useState({}),
    [limit, more] = useState(80),
    chosen =
      s.subjects.find((x) => x.key === norm(f.subject || ""))?.name || "",
    rows = filter(s.all, { ...f, subject: chosen });
  useEffect(() => {
    if (f.subject && f.subject !== chosen)
      set((old) => ({ ...old, subject: chosen }));
  }, [chosen, f.subject]);
  const prop = (k) => ({
    value: f[k] || "",
    onChange: (e) => set({ ...f, [k]: e.target.value }),
  });
  return (
    <Panel
      title="Study history"
      icon={HistoryIcon}
      extra={
        <Btn icon={Plus} className="primary" onClick={() => show("entry")}>
          {t("Log study")}
        </Btn>
      }
    >
      <div className="filters">
        <label>
          {t("Search")}
          <input
            type="search"
            autoFocus={search}
            placeholder={t("Subject, chapter or topic")}
            {...prop("q")}
          />
        </label>
        <label>
          {t("Subject")}
          <select {...prop("subject")} value={chosen}>
            <option value="">{t("All subjects")}</option>
            {s.subjects.map((x) => (
              <option key={x.key}>{x.name}</option>
            ))}
          </select>
        </label>
        {["start", "end"].map((k, i) => (
          <label key={k}>
            {t(i ? "To" : "From")}
            <input type="date" {...prop(k)} />
          </label>
        ))}
        <Btn className="outline" onClick={() => set({})}>
          {t("Clear filters")}
        </Btn>
      </div>
      <p>
        {f.start && f.end && f.start > f.end && (
          <span className="error" role="alert">
            {t("End date must be on or after start date.")}{" "}
          </span>
        )}
        {rows.length} {t(rows.length === 1 ? "result" : "results")} ·{" "}
        {fmt(sum(rows))}
      </p>
      {rows.length > limit && (
        <Btn onClick={() => more(limit + 100)}>{t("Show more")}</Btn>
      )}
      {rows.slice(0, limit).map((x) => (
        <Row key={x.id} x={x} />
      ))}
      {!rows.length && (
        <p>
          {t(
            s.all.length
              ? "No matching sessions."
              : "No sessions yet. Log your first study session.",
          )}
        </p>
      )}
    </Panel>
  );
}
export function Weekly() {
  let { db, s, show, t } = useApp();
  return (
    <Panel
      title="Weekly target"
      icon={Target}
      cls="weekly"
      extra={
        <Btn
          icon={Pencil}
          label={t("Set weekly target")}
          onClick={() => show("weekly")}
        />
      }
    >
      <div className="split">
        <b>
          <strong>
            {s.total > 0 && s.total < 1 ? fmt(s.total) : hours(s.total)}
          </strong>{" "}
          / {db.target || "–"} {t("hrs")}
        </b>
        <b>{db.target ? s.pct + "%" : ""}</b>
      </div>
      <progress
        aria-label={t("Weekly target")}
        value={Math.min(100, s.pct)}
        max="100"
      />
      {db.target ? (
        <small>
          {fmt(s.left)} {t("remaining")} · {t("Last 7 days")}
        </small>
      ) : (
        <Btn className="text" onClick={() => show("weekly")}>
          {t("Set weekly target")}
        </Btn>
      )}
    </Panel>
  );
}
export function Alerts({ compact = false }) {
  return <Insights compact={compact} />;
}
export function Subjects() {
  const { s, t } = useApp();
  return (
    <Panel icon={BookOpen} title="Subject snapshot" cls="subjects">
      <small>
        {t("Last 7 days")} · {t("All-time average confidence")}
      </small>
      {!s.subjects.length && <p>{t("Log a session to compare subjects.")}</p>}
      {s.subjects.map((x) => (
        <div key={x.key} className="subject">
          <div className="split">
            <b>{x.name}</b>
            <span>
              {fmt(x.minutes)} · {decimal(x.confidence)}/5
            </span>
          </div>
          <progress
            aria-label={x.name}
            max={s.total || 1}
            value={x.minutes}
            title={x.minutes + " min"}
          />
        </div>
      ))}
    </Panel>
  );
}
export function Weak() {
  const { s, t, db } = useApp();
  const flags = s.subjects
    .map((x) => ({ ...x, ...evidence(db, { subject: x.name }) }))
    .filter((x) => x.strong);
  return (
    <Panel icon={TrendingDown} title="Lowest reported confidence" cls="weak">
      {s.weak.map((x) => (
        <p className="low" key={x.key}>
          <b dir="auto">{x.name}</b> · {x.lowest}/5 · {x.count}{" "}
          {t(x.count === 1 ? "session" : "sessions")}
        </p>
      ))}
      <small>
        {t(
          s.weak.length
            ? "Lowest self-rated confidence across all sessions."
            : "Add a confidence rating to see this insight.",
        )}
      </small>
      {flags.map((x) => (
        <p key={x.key}>
          {t("Practice again")} · {x.name} ·{" "}
          {x.hints.map((v) => t(v)).join(" · ")}
        </p>
      ))}
    </Panel>
  );
}
