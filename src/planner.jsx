import React, { useState } from "react";
import { Btn, Dialog, Panel, Field, data, useApp, choices } from "./core";
import { fmt, uid, shift, date, days, sum, valid, iso, norm } from "./model";
import {
  active,
  length,
  windowFor,
  allocate,
  orderDate,
  overdue,
  workload,
  remainingWork,
  objective,
  label,
  words,
  blockError,
  mins,
  clock,
  recommend,
  schedule,
  upsert,
} from "./learning";
import {
  BookOpen,
  Check,
  Plus,
  Pencil,
  Trash2,
  CalendarCheck,
  Compass,
  ArrowRight,
  RotateCcw,
  Play,
  ListChecks,
} from "lucide-react";
export function Profile() {
  const { db, p, t, save, close, show, today } = useApp(),
    [error, set] = useState("");
  return (
    <Dialog title="Study profile">
      <form
        onSubmit={(e) => {
          const f = data(e),
            days = new FormData(e.currentTarget).getAll("available");
          const prefs = {
            ...p,
            ...f,
            weekdays: days.join(""),
            daily: +f.daily,
            Pomodoro: +f.Pomodoro,
            setup: true,
          };
          delete prefs.available;
          delete prefs.weekGoal;
          if (
            !days.length ||
            mins(f.finish) - mins(f.begin) < prefs.daily ||
            words(f.holidays).some((x) => !valid(x))
          )
            return set("Check your study window, weekdays and holidays.");
          if (
            save(
              {
                ...db,
                prefs,
                target: f.weekGoal
                  ? +((prefs.daily * days.length) / 60).toFixed(2)
                  : db.target,
              },
              "Saved",
            )
          ) {
            if (!p.setup) show("build");
            else close();
          }
        }}
      >
        <div className="pair">
          <Field
            name="name"
            label="Preferred name"
            value={p.name}
            maxLength="32"
          />
          <Field
            name="lang"
            label="Language"
            value={p.lang || "en"}
            options={[
              ["en", "English"],
              ["hi", "हिन्दी"],
              ["mix", "Hinglish"],
            ]}
          />
        </div>
        <div className="pair">
          <Field
            name="student"
            label="Student type"
            options={[
              "Independent learner",
              "School",
              "College",
              "Competitive exam",
            ]}
            value={p.student}
          />
          <Field name="exam" label="Class or examination" value={p.exam} />
        </div>
        <Field
          name="subjects"
          label="Subjects (comma separated)"
          value={p.subjects}
        />
        <div className="pair">
          <Field
            name="difficult"
            label="Difficult subjects"
            value={p.difficult}
          />
          <Field
            type="date"
            name="examDate"
            label="Exam date"
            value={p.examDate}
          />
        </div>
        <div className="pair">
          <Field
            type="number"
            min="1"
            max="1440"
            name="daily"
            label="Daily minutes"
            required
            value={p.daily || 120}
          />
          <Field
            type="number"
            min="1"
            max="1440"
            name="Pomodoro"
            label="Focus minutes"
            required
            value={p.Pomodoro || 25}
          />
        </div>
        <div className="pair">
          <Field
            type="time"
            name="begin"
            label="From"
            required
            value={p.begin || "09:00"}
          />
          <Field
            type="time"
            name="finish"
            label="To"
            required
            value={p.finish || "21:00"}
          />
        </div>
        <fieldset>
          <legend>{t("Available days")}</legend>
          <div className="actions">
            {[1, 2, 3, 4, 5, 6, 0].map((i) => (
              <label className="inline" key={i}>
                <input
                  type="checkbox"
                  name="available"
                  value={i}
                  defaultChecked={(p.weekdays ?? "1234560").includes(String(i))}
                />
                {t(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i])}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          name="holidays"
          label="Holidays (YYYY-MM-DD, …)"
          value={p.holidays}
        />
        <label className="inline">
          <input type="checkbox" name="weekGoal" defaultChecked={!db.target} />
          {t("Use available hours as my weekly target")}
        </label>
        {error && (
          <p role="alert" className="error">
            {t(error)}
          </p>
        )}
        <button className="primary">
          {t(p.setup ? "Save" : "Create your first study plan")}
        </button>
        <Btn onClick={close}>{t("Skip")}</Btn>
      </form>
    </Dialog>
  );
}
export function PlanForm({ item = {} }) {
  const { db, p, t, today, save, close } = useApp(),
    [error, set] = useState("");
  let [start, time] = useState(item.time || p.begin || "09:00"),
    [duration, dur] = useState(length(item));
  const end = mins(start) + Number(duration);
  return (
    <Dialog title="Plan study">
      <form
        onSubmit={(e) => {
          let f = data(e);
          const x = {
            ...item,
            ...f,
            id: item.id || uid(),
            duration: +duration,
            remind: !!f.remind,
            review: !!f.review,
            reminderId: uid(),
            rescheduled:
              !!item.rescheduled ||
              (!!item.id && (item.date !== f.date || item.time !== start)),
          };
          if (item.id && (item.date !== f.date || item.time !== start))
            x.skipped = false;
          delete x.end;
          if (length(item) !== x.duration) x.left = 0;
          const error = blockError(db.plans, x);
          if (error) return set(error);
          if (save({ ...db, plans: upsert(db.plans, x) }, "Plan saved"))
            close();
        }}
      >
        <Field
          name="name"
          label="Subject or task"
          required
          pattern=".*\S.*"
          value={item.name || item.title}
          maxLength={160}
        />
        <div className="pair">
          <Field
            name="subject"
            label="Subject"
            value={item.subject}
            list="subjects"
          />
          <Field
            name="goal"
            label="Linked goal"
            options={choices(db, t)}
            value={item.goal}
          />
        </div>
        <datalist id="subjects">
          {words(p.subjects).map((s, i) => (
            <option key={i}>{s}</option>
          ))}
        </datalist>
        <div className="pair">
          <Field
            name="date"
            type="date"
            min="1000-01-01"
            max="9999-12-31"
            required
            label="Date"
            value={item.date || today}
          />
          <Field
            name="deadline"
            type="date"
            label="Deadline"
            value={item.deadline}
          />
        </div>
        <div className="pair">
          <Field
            name="time"
            type="time"
            required
            label="Start time"
            value={start}
            onChange={(e) => time(e.target.value)}
          />
          <label>
            {t("End time")}
            <input
              type="time"
              value={
                start && duration > 0 && end <= 1440 ? clock(end % 1440) : ""
              }
              onChange={(e) =>
                dur(
                  e.target.value && start
                    ? (mins(e.target.value) || 1440) - mins(start)
                    : "",
                )
              }
            />
          </label>
        </div>
        <div className="pair">
          <label>
            {t("Estimated minutes")}
            <input
              required
              name="duration"
              type="number"
              min="1"
              max="1440"
              value={duration}
              onChange={(e) => dur(e.target.value)}
            />
          </label>
          <Field
            name="priority"
            label="Priority"
            options={["Normal", "High", "Low"]}
            value={item.priority}
          />
        </div>
        <details open={!!item.chapter || !!item.notes}>
          <summary>{t("Chapter, topic & notes")}</summary>
          <div className="pair">
            <Field name="chapter" label="Chapter" value={item.chapter} />
            <Field name="topic" label="Topic" value={item.topic} />
            <Field
              name="difficulty"
              label="Difficulty"
              options={["Normal", "Easy", "Hard"]}
              value={item.difficulty}
            />
            <Field
              name="type"
              label="Activity"
              options={["Study", "New topic", "Practice", "Revision", "Test"]}
              value={item.type}
            />
          </div>
          <Field
            name="notes"
            label="Notes"
            type="textarea"
            value={item.notes}
          />
          <Field
            name="criteria"
            label="Completion criteria"
            value={item.criteria}
          />
        </details>
        <div className="actions">
          {["remind", "review"].map((k, i) => (
            <label key={k} className="inline">
              <input type="checkbox" name={k} defaultChecked={item[k]} />
              {t(i ? "Schedule revision" : "Reminder")}
            </label>
          ))}
        </div>
        {error && (
          <p role="alert" className="error">
            {t(error)}
          </p>
        )}
        <button className="primary">{t("Save plan")}</button>
      </form>
    </Dialog>
  );
}
export function startTask(ctx, x) {
  const { db, show, go } = ctx;
  if (db.timer) return go("Focus");
  show("start", {
    ...objective(x),
    duration: remainingWork([x]),
    name: x.name || x.title || "",
    notes: x.notes || x.criteria || "",
  });
}
export function PlanRow({ x }) {
  const ctx = useApp(),
    { db, save, show, today, t, remove, go } = ctx;
  const session = db.sessions.find((s) => s.planId === x.id);
  const running = db.timer?.planId === x.id;
  const status = x.done
    ? "Completed"
    : x.skipped
      ? "Skipped"
      : running
        ? "In progress"
        : x.partial
          ? "Partially completed"
          : overdue(x, today)
            ? "Missed"
            : x.rescheduled
              ? "Rescheduled"
              : "Upcoming";
  function patch(fields) {
    let next = { ...x, ...fields };
    const err = blockError(db.plans, next);
    if (err && !next.skipped) return show("plan", next);
    save(
      {
        ...db,
        plans: upsert(db.plans, next),
        revisions:
          fields.done && x.review
            ? schedule(db, { ...x, subject: x.subject || x.name }, today)
            : db.revisions,
      },
      "Saved",
      true,
    );
  }
  function split() {
    const a = Math.floor(remainingWork([x]) / 2),
      b = remainingWork([x]) - a;
    const first = { ...x, duration: a, left: 0 },
      second = {
        ...x,
        id: uid(),
        duration: b,
        left: 0,
        time: clock(mins(x.time) + a),
        reminderId: uid(),
      };
    save({ ...db, plans: [second, ...upsert(db.plans, first)] }, "Saved", true);
  }
  return (
    <article className="record planRow">
      <div>
        <b>{x.name}</b>
        <small>
          {x.partial && !!x.left && fmt(x.left) + " " + t("remaining") + " · "}
          {x.date} · {x.time} – {clock(mins(x.time) + length(x))} ·{" "}
          {fmt(length(x))} · {t(status)}
        </small>
        <small>
          {[
            label(x),
            x.criteria,
            x.deadline && t("Deadline") + " " + x.deadline,
          ]
            .filter(Boolean)
            .join(" · ")}
        </small>
        <div className="actions">
          {active(x) && (!db.timer || running) && (
            <Btn
              className="text"
              icon={Play}
              onClick={() => startTask(ctx, { ...x, planId: x.id })}
            >
              {t(running ? "Focus" : "Start now")}
            </Btn>
          )}
          {(session || x.date <= today) && (
            <Btn
              className="text planLog"
              onClick={() =>
                show(
                  "entry",
                  session || { ...objective(x), date: x.date, planId: x.id },
                )
              }
            >
              {t(session ? "Edit session" : "Log study")}
            </Btn>
          )}
        </div>
        <details>
          <summary>{t("Task options")}</summary>
          {x.notes}
          <div className="actions">
            {[
              "Partially completed",
              "Skip",
              "Reschedule",
              "Duplicate",
              "Carry forward",
              "Split",
            ].map((n, i) => (
              <Btn
                className="outline"
                key={n}
                disabled={
                  i === 5 &&
                  (remainingWork([x]) < 2 ||
                    remainingWork([x]) > length(x) ||
                    !active(x))
                }
                onClick={() =>
                  [
                    () =>
                      patch({
                        partial: true,
                        done: false,
                        skipped: false,
                        left: 0,
                      }),
                    () => patch({ skipped: true, done: false }),
                    () => show("plan", x),
                    () =>
                      show("plan", {
                        ...x,
                        id: "",
                        left: 0,
                        done: false,
                        partial: false,
                        skipped: false,
                      }),
                    () =>
                      show("plan", {
                        ...x,
                        date: shift(x.date > today ? x.date : today, 1),
                        rescheduled: true,
                        skipped: false,
                      }),
                    split,
                  ][i]()
                }
              >
                {t(n)}
              </Btn>
            ))}
          </div>
        </details>
      </div>
      <div className="actions">
        <Btn
          icon={Check}
          label={t(x.done ? "Reopen" : "Mark complete")}
          aria-pressed={!!x.done}
          onClick={() =>
            patch({ done: !x.done, partial: false, skipped: false, left: 0 })
          }
        />
        <Btn icon={Pencil} label={t("Edit")} onClick={() => show("plan", x)} />
        <Btn
          icon={Trash2}
          label={t("Delete")}
          onClick={() => remove("plans", x)}
        />
      </div>
    </article>
  );
}
export function Daily({ all = false, brief = false }) {
  const { db, p, s, t, today, show, go } = useApp(),
    [mode, choose] = useState("Today");
  const plans = [...db.plans].sort(orderDate),
    list = plans.filter((x) => x.date === today);
  const missed = plans.filter((x) => overdue(x, today, db.timer));
  if (brief)
    return (
      <Panel
        title="Today’s plan"
        cls="agenda"
        icon={CalendarCheck}
        extra={
          <Btn icon={Plus} className="outline" onClick={() => show("plan")}>
            {t("Plan study")}
          </Btn>
        }
      >
        <small>
          {fmt(windowFor(p, today).budget)} {t("Available")} ·{" "}
          {fmt(workload(list.filter((x) => !x.skipped)))} {t("Planned")}
        </small>
        {list.length ? (
          <div className="agendaRows">
            {[...list.filter(active), ...list.filter((x) => !active(x))]
              .slice(0, 3)
              .map((x) => (
                <Btn key={x.id} onClick={() => show("plan", x)}>
                  <time>{x.time}</time>
                  <span />
                  <div>
                    {x.name}
                    <small>
                      {fmt(length(x))}
                      {!active(x) &&
                        " · " + t(x.done ? "Completed" : "Skipped")}
                    </small>
                  </div>
                </Btn>
              ))}
          </div>
        ) : (
          <p>{t("No tasks here. Add a study block or build a timetable.")}</p>
        )}
        <div className="actions">
          <Btn className="text" onClick={() => show("build")}>
            {t("Build timetable")}
          </Btn>
          {missed.length > 0 && (
            <Btn onClick={() => show("recover")} label={t("Recovery mode")}>
              {t("Recovery mode")} ({missed.length})
            </Btn>
          )}
          <Btn icon={ArrowRight} onClick={() => go("Timetable")}>
            {t("View all")}
          </Btn>
        </div>
      </Panel>
    );

  const rows =
    mode === "Today"
      ? list
      : mode === "Week"
        ? plans.filter((x) => x.date >= today && x.date <= shift(today, 6))
        : mode === "Upcoming"
          ? plans.filter((x) => active(x) && x.date > today)
          : missed;
  return (
    <Panel
      title="Today’s plan"
      icon={CalendarCheck}
      cls="daily"
      extra={
        <Btn icon={Plus} className="outline" onClick={() => show("plan")}>
          {t("Plan study")}
        </Btn>
      }
    >
      {all && (
        <div className="actions">
          {["Today", "Week", "Upcoming", "Backlog"].map((n) => (
            <Btn key={n} aria-pressed={n === mode} onClick={() => choose(n)}>
              {t(n)}
            </Btn>
          ))}
        </div>
      )}
      <div className="numbers">
        {[
          ["Available", fmt(windowFor(p, today).budget)],
          ["Planned", fmt(workload(list.filter((x) => !x.skipped)))],
          ["Studied", fmt(s.todayMinutes)],
          ["Remaining", fmt(remainingWork(list.filter(active)))],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{t(k)}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <small>
        {list.filter((x) => x.done).length} {t("Completed")} ·{" "}
        {list.filter(active).length} {t("remaining")} · {missed.length}{" "}
        {t("Missed")}
      </small>
      {(all ? rows : rows.slice(0, 3)).map((x) => (
        <PlanRow key={x.id} x={x} />
      ))}
      {!rows.length && (
        <p>{t("No tasks here. Add a study block or build a timetable.")}</p>
      )}
      <div className="actions">
        <Btn className="text" onClick={() => show("build")}>
          {t("Build timetable")}
        </Btn>
        {!!missed.length && (
          <Btn onClick={() => show("recover")}>{t("Recovery mode")}</Btn>
        )}
        {!all && (
          <Btn icon={ArrowRight} onClick={() => go("Timetable")}>
            {t("View all")}
          </Btn>
        )}
      </div>
    </Panel>
  );
}
export function Builder({ recover = false }) {
  const { db, p, t, today, save, close, show } = useApp();
  const [n, count] = useState(recover ? 3 : 7),
    [reduce, light] = useState(false),
    [rebuild, all] = useState(false),
    [error, set] = useState(""),
    [preview, view] = useState(null);
  const [names, edit] = useState(p.subjects || ""),
    [duration, change] = useState(p.Pomodoro || 25);
  const missed = db.plans
    .filter(
      (x) =>
        active(x) &&
        (rebuild || overdue(x, today)) &&
        db.timer?.planId !== x.id,
    )
    .map((x) =>
      x.partial && x.left ? { ...x, duration: x.left, left: 0 } : x,
    );
  function plan(e) {
    e.preventDefault();
    let items = recover
      ? missed
      : words(names).map((name) => ({
          subject: name,
          name,
          id: uid(),
          duration: +duration,
          deadline: p.examDate || "",
          priority: words(p.difficult).includes(name) ? "High" : "Normal",
        }));
    if (!items.length) return set("Add a subject or choose tasks first.");
    view({ ...allocate(db, items, today, +n, reduce), items, source: db });
    set("");
  }
  function apply() {
    if (preview.source !== db) return set("Data changed. Preview again.");
    const plans = [
      ...db.plans.filter((x) => !preview.items.some((y) => x.id === y.id)),
      ...preview.rest.filter((x) => recover),
      ...preview.blocks,
    ];
    for (let x of preview.blocks) {
      const err = blockError(plans, x);
      if (err) return set(err);
      const { start, end, budget } = windowFor(p, x.date, true);
      const placed = plans.filter((y) => y.date === x.date && !y.skipped);
      const other = placed.filter((y) => !preview.blocks.includes(y));
      if (
        x.date < today ||
        x.date >= shift(today, +n) ||
        mins(x.time) < start ||
        mins(x.time) + length(x) > end ||
        workload(placed) -
          workload(other) +
          Math.max(
            workload(other),
            Math.ceil(sum(db.sessions.filter((y) => y.date === x.date))),
          ) >
          windowFor(p, x.date).budget ||
        workload(placed) - workload(other) > budget
      )
        return set("Check your study window, weekdays and holidays.");
    }
    if (save({ ...db, plans }, "Plan saved", true)) close();
  }
  return (
    <Dialog title={recover ? "Recovery mode" : "Build timetable"}>
      <form onSubmit={plan} onChange={() => view(null)}>
        {recover ? (
          <>
            <b>
              {missed.length} · {fmt(workload(missed))} {t("remaining")}
            </b>
            {missed.map((x) => (
              <small key={x.id}>
                {x.name} · {fmt(length(x))}{" "}
                {x.deadline && t("Deadline") + " " + x.deadline}
              </small>
            ))}
            <div className="actions">
              <Btn
                className="outline"
                onClick={() => {
                  count(3);
                  view(null);
                }}
              >
                {t("Recover in 3 days")}
              </Btn>
              <Btn
                className="outline"
                onClick={() => {
                  count(7 - ((date(today).getDay() + 6) % 7));
                  view(null);
                }}
              >
                {t("This week")}
              </Btn>
            </div>
            <label className="inline">
              <input
                type="checkbox"
                checked={rebuild}
                onChange={(e) => all(e.target.checked)}
              />
              {t("Rebuild my timetable")}
            </label>
            <label className="inline">
              <input
                type="checkbox"
                checked={reduce}
                onChange={(e) => light(e.target.checked)}
              />
              {t("Reduce workload")} · 30m/{t("Day")}
            </label>
          </>
        ) : (
          <>
            <Field
              name="subjects"
              label="Subjects (comma separated)"
              value={names}
              required
              onChange={(e) => edit(e.target.value)}
            />
            <Field
              type="number"
              name="minutes"
              label="Minutes per subject"
              value={duration}
              required
              min="1"
              max="1440"
              onChange={(e) => change(e.target.value)}
            />
          </>
        )}
        <label>
          {t("Days from today")}
          <input
            type="number"
            min="1"
            max="180"
            value={n}
            required
            onChange={(e) => count(e.target.value)}
          />
        </label>
        <small>
          {fmt(p.daily || 120)} · {p.begin || "09:00"} – {p.finish || "21:00"} ·{" "}
          {t("Allow five minutes between blocks.")}
        </small>
        <button className="primary">{t("Preview")}</button>
      </form>
      {preview && (
        <>
          <h3>
            {fmt(workload(preview.blocks))} ·{" "}
            {new Set(preview.blocks.map((x) => x.date)).size}{" "}
            {t("Available days")}
          </h3>
          {preview.blocks.map((x, i) => (
            <div className="hint" key={x.id}>
              <b>
                {x.name} · {fmt(x.duration)}
              </b>
              <div className="pair">
                {["date", "time"].map((k) => (
                  <Field
                    key={k + x.id}
                    type={k}
                    label={k === "date" ? "Date" : "Start time"}
                    value={x[k]}
                    onChange={(e) =>
                      view({
                        ...preview,
                        blocks: preview.blocks.map((b, j) =>
                          i === j ? { ...b, [k]: e.target.value } : b,
                        ),
                      })
                    }
                  />
                ))}
              </div>
            </div>
          ))}
          {!!preview.remaining && (
            <p>
              {t("Unscheduled")} · {fmt(preview.remaining)} ·{" "}
              {preview.rest.map((x) => x.name).join(", ")}
            </p>
          )}
          <div className="actions">
            <Btn
              className="primary"
              disabled={!preview.blocks.length}
              onClick={apply}
            >
              {t("Apply plan")}
            </Btn>
            <Btn onClick={close}>{t("Cancel")}</Btn>
          </div>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}
      <Btn className="text" onClick={() => show("profile")}>
        {t("Study profile")}
      </Btn>
    </Dialog>
  );
}
export function Next({ brief = false }) {
  const ctx = useApp(),
    { db, p, t, today, show, go, pref } = ctx;
  const [time, duration] = useState(30),
    [energy, select] = useState("Normal"),
    [i, idx] = useState(0);
  const [tuning, tune] = useState(false);
  let choices = recommend(db, today, +time, energy),
    x = choices[i % choices.length];
  return (
    <Panel
      icon={Compass}
      title="What should I study now?"
      cls="next"
      extra={
        brief && choices.length > 0 ? (
          <Btn
            className="tune"
            aria-expanded={tuning}
            onClick={() => tune(!tuning)}
          >
            {time}m · {t(energy)} {tuning ? "−" : "+"}
          </Btn>
        ) : null
      }
    >
      {(!brief || tuning) && choices.length > 0 && (
        <div className="actions">
          {[15, 30, 45, 60].map((v) => (
            <Btn
              key={v}
              aria-pressed={+time === v}
              onClick={() => {
                duration(v);
                idx(0);
              }}
            >
              {v}m
            </Btn>
          ))}
          <input
            title={t("Custom minutes")}
            aria-label={t("Custom minutes")}
            type="number"
            min={1}
            max={1440}
            value={time}
            onChange={(e) => duration(e.target.value)}
          />
          <select
            aria-label={t("Energy")}
            value={energy}
            onChange={(e) => {
              select(e.target.value);
              idx(0);
            }}
          >
            {["Low energy", "Normal", "High energy"].map((v) => (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </div>
      )}
      {time < 1 || time > 1440 || !Number.isInteger(+time) ? (
        <p>{t("Enter 1 to 1,440 whole minutes.")}</p>
      ) : x ? (
        <>
          <div className="recommend">
            <small>
              {brief && x.title === (x.topic || x.chapter || x.subject)
                ? null
                : t(x.title) + " · "}
              {fmt(x.duration)}
            </small>
            <h2>{brief ? x.topic || x.chapter || x.subject : label(x)}</h2>
            {brief && (x.topic || x.chapter) && (
              <b>
                {[x.subject, x.topic && x.chapter].filter(Boolean).join(" · ")}
              </b>
            )}
            {x.criteria && <p>{x.criteria}</p>}
            <p>{x.why.map((w) => t(w)).join(" · ")}</p>
          </div>
          <div className="actions">
            <Btn
              className="primary"
              icon={Play}
              onClick={() => startTask(ctx, x)}
            >
              {t(db.timer ? "Focus" : "Start studying")}
            </Btn>
            {choices.length > 1 && (
              <Btn onClick={() => idx(i + 1)}>{t("Choose another")}</Btn>
            )}
            <Btn
              onClick={() =>
                show(
                  "plan",
                  db.plans.find((y) => y.id === x.planId) || {
                    ...objective(x),
                    name: label(x),
                    duration: x.duration,
                  },
                )
              }
            >
              {t("Schedule for later")}
            </Btn>
          </div>
        </>
      ) : (
        <>
          <p>
            {t(
              "Choose your subjects and available hours to get a recommendation.",
            )}
          </p>
          <div className="actions">
            <Btn
              className="primary"
              icon={ArrowRight}
              onClick={() => show(p.setup ? "build" : "profile")}
            >
              {t("Create your first study plan")}
            </Btn>
            {!p.setup && (
              <Btn
                onClick={() => {
                  pref({ setup: true });
                  show("plan");
                }}
              >
                {t("Skip")}
              </Btn>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}
