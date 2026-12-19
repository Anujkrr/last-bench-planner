import Flip from "./Flip";
import React, { useState, useEffect } from "react";
import {
  Target,
  Plus,
  Flag,
  BookOpen,
  FlaskConical,
  GraduationCap,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Check,
  Clock3,
  Hourglass,
  Archive,
  Trash2,
  Pencil,
  ChevronsUpDown,
  AlarmClock,
  RotateCcw,
  Notebook,
  PenLine,
  ClipboardCheck,
  Sun,
  Moon,
  Layers,
} from "lucide-react";
import {
  useApp,
  Panel,
  Btn,
  Field,
  Dialog,
  data,
  Row,
  Weekly,
  Alerts,
} from "./core";
import {
  pad,
  iso,
  date,
  shift,
  days,
  fmt,
  filter,
  sum,
  goalMinutes,
  uid,
  valid,
  decimal,
  group,
} from "./model";
import { PlanForm, PlanRow } from "./planner";
import { Outlook } from "./insights";
export { PlanForm, PlanRow };
export const glyphs = {
  Flag,
  Book: BookOpen,
  Lab: FlaskConical,
  Target,
  Study: Notebook,
  Revision: RotateCcw,
  Practice: PenLine,
  Test: ClipboardCheck,
  "New topic": GraduationCap,
  "Rest day": Moon,
  Multiple: Layers,
};
const tones = ["#789d16", "#8070c0", "#e36318", "#31776c", "#bc5272"];
export const state = (db, g, today) =>
  g.archived
    ? "Archived"
    : g.paused
      ? "Paused"
      : g.done || goalMinutes(db, g) >= g.hours * 60
        ? "Completed"
        : today > g.end
          ? "Expired"
          : today < g.start
            ? "Upcoming"
            : "Active";
export const remaining = (end) =>
  Math.max(
    0,
    Math.ceil((date(shift(end, 1)).setHours(0, 0, 0, 0) - Date.now()) / 1000),
  );
export function Countdown({ g }) {
  let { t, db, today } = useApp(),
    [n, set] = useState(() => remaining(g.end));
  useEffect(() => {
    set(remaining(g.end));
    const i = setInterval(() => set(remaining(g.end)), 1000);
    return () => clearInterval(i);
  }, [g.end]);
  const st = state(db, g, today);
  return ["Expired", "Paused", "Completed", "Archived"].includes(st) ? (
    <b>{t(st)}</b>
  ) : (
    <div className="count">
      {[86400, 3600, 60, 1].map((v, i) => (
        <span key={v}>
          <Flip
            value={pad(
              Math.floor(n / v) % (i === 0 ? Infinity : i === 1 ? 24 : 60),
            )}
          />
          <small>{t(["d", "h", "m", "s"][i])}</small>
        </span>
      ))}
    </div>
  );
}
export function GoalForm({ item: g = {} }) {
  let { t, save, close, db, today } = useApp(),
    [err, set] = useState("");
  return (
    <Dialog title={g.id ? "Edit goal" : "New goal"}>
      <form
        onSubmit={(e) => {
          let v = data(e);
          if (!v.name.trim() || v.start > v.end)
            return set("Check the name and date range.");
          const x = {
            ...g,
            ...v,
            id: g.id || uid(),
            hours: +v.hours,
            done: !!v.done,
            paused: !!v.paused && !v.done,
            remind: !!v.remind,
          };
          if (g.id && (x.end !== g.end || x.remind !== g.remind))
            x.reminderId = uid();
          if (
            save(
              { ...db, goals: [x, ...db.goals.filter((y) => y.id !== x.id)] },
              "Goal saved",
            )
          )
            close();
        }}
      >
        <Field
          name="name"
          label="Goal name"
          required
          value={g.name}
          maxLength={90}
        />
        <div className="pair">
          <Field name="subject" label="Subject" value={g.subject} />
          <Field
            name="hours"
            label="Target hours"
            type="number"
            min=".01"
            step=".01"
            max="100000"
            required
            value={g.hours}
          />
        </div>
        <div className="pair">
          <Field
            name="start"
            label="Start date"
            type="date"
            min="1000-01-01"
            max="9999-12-31"
            required
            value={g.start || today}
          />
          <Field
            name="end"
            label="Deadline"
            type="date"
            min="1000-01-01"
            max="9999-12-30"
            required
            value={g.end || shift(today, 7)}
          />
        </div>
        <Field
          name="milestones"
          type="textarea"
          label="Milestones · one per line"
          value={g.milestones}
        />
        <div className="pair">
          <Field
            name="color"
            type="color"
            label="Color"
            value={g.color || tones[db.goals.length % 5]}
          />
          <Field
            name="glyph"
            label="Symbol"
            options={Object.keys(glyphs).slice(0, 4)}
            value={g.glyph}
          />
        </div>
        <label className="inline">
          <input name="remind" type="checkbox" defaultChecked={g.remind} />
          {t("Remind me on the deadline")}
        </label>
        <label className="inline">
          <input type="checkbox" name="paused" defaultChecked={g.paused} />
          {t("Paused")}
        </label>
        <label className="inline">
          <input type="checkbox" name="done" defaultChecked={g.done} />
          {t("Mark complete")}
        </label>
        {err && <div className="error">{t(err)}</div>}
        <button className="primary">{t("Save goal")}</button>
      </form>
    </Dialog>
  );
}
export function GoalRow({ g, detail = false }) {
  const { db, t, today, show, remove, save, close } = useApp();
  const min = goalMinutes(db, g),
    need = g.done ? 0 : Math.max(0, 60 * g.hours - min),
    pct = Math.min(100, decimal((100 * min) / (g.hours * 60))),
    Icon = glyphs[g.glyph] || Flag,
    st = state(db, g, today);
  const title = (
    <>
      <Icon style={{ color: g.color }} />
      <div>
        <b>{g.name}</b>
        <small>
          {g.start.slice(5)} – {g.end.slice(5)} · {t(st)}
        </small>
      </div>
      <b>{pct}%</b>
    </>
  );
  return detail ? (
    <Dialog title="Goal details">
      <div className="goal">{title}</div>
      <progress value={Math.min(100, pct)} max="100" />
      <Countdown g={g} />
      <p>
        {g.subject} · {fmt(min)} / {g.hours} {t("hrs")} · {fmt(need)}{" "}
        {t("remaining")}
      </p>
      <small>
        {g.start} – {g.end}
      </small>
      <Outlook g={g} />
      {g.milestones
        .split("\n")
        .filter(Boolean)
        .map((m, i) => (
          <p key={i}>
            {m} ·{" "}
            {fmt(
              sum(
                db.sessions.filter(
                  (x) =>
                    x.goal === g.id &&
                    x.milestone === m &&
                    x.date >= g.start &&
                    x.date <= g.end,
                ),
              ),
            )}
          </p>
        ))}
      <div className="tools">
        <Btn
          className="primary"
          icon={Plus}
          onClick={() => show("entry", { goal: g.id, subject: g.subject })}
        >
          {t("Log study")}
        </Btn>
        <Btn icon={Pencil} onClick={() => show("goal", g)}>
          {t("Edit")}
        </Btn>
        <Btn
          icon={Archive}
          onClick={() => {
            save({
              ...db,
              goals: db.goals.map((y) =>
                y.id === g.id ? { ...g, archived: !g.archived } : y,
              ),
            });
            close();
          }}
        >
          {t(g.archived ? "Restore" : "Archive")}
        </Btn>
        <Btn
          icon={Trash2}
          label={t("Delete")}
          onClick={() => {
            if (remove("goals", g)) close();
          }}
        />
      </div>
      {filter(db.sessions)
        .filter((x) => x.goal === g.id)
        .map((x) => (
          <Row key={x.id} x={x} />
        ))}
    </Dialog>
  ) : (
    <button className="gline" onClick={() => show("detail", g)}>
      <div className="goal">{title}</div>
      <progress
        value={Math.min(pct, 100)}
        max="100"
        style={{ "--accent": g.color }}
      />
    </button>
  );
}
export function Goals() {
  const { db, t, show, today } = useApp();
  return (
    <>
      <div className="grid">
        <Weekly />
        <Alerts />
      </div>
      <Panel
        title="Goal threads"
        icon={Flag}
        extra={
          <Btn className="primary" icon={Plus} onClick={() => show("goal")}>
            {t("New goal")}
          </Btn>
        }
      >
        {[
          "Active",
          "Upcoming",
          "Paused",
          "Completed",
          "Expired",
          "Archived",
        ].map((st) => {
          let list = db.goals.filter((g) => state(db, g, today) === st);
          return (
            <details key={st} open={!!list.length}>
              <summary>
                {t(st)} ({list.length})
              </summary>
              {list.map((g) => (
                <GoalRow g={g} key={g.id} />
              ))}
            </details>
          );
        })}
      </Panel>
    </>
  );
}
export function Day({ day }) {
  let { s, db, show, t, today } = useApp(),
    records = s.all.filter((x) => x.date === day),
    plans = db.plans.filter((x) => x.date === day);
  return (
    <>
      <div className="split">
        <b>
          {t("Completed")} · {fmt(sum(records))}
        </b>
        {day <= today && (
          <Btn
            icon={Plus}
            className="outline"
            onClick={() => show("entry", { date: day })}
          >
            {t("Log study")}
          </Btn>
        )}
      </div>
      {records.map((x) => (
        <Row key={x.id} x={x} />
      ))}
      <div className="split">
        <b>
          {t("Planned")} · {plans.length}
        </b>
        <Btn icon={Plus} onClick={() => show("plan", { date: day })}>
          {t("Plan study")}
        </Btn>
      </div>
      {plans.map((x) => (
        <PlanRow key={x.id} x={x} />
      ))}
      {[...db.revisions, ...db.tests]
        .filter((x) => x.date === day)
        .map((x) => (
          <Btn
            key={x.id}
            onClick={() => show(x.total ? "tests" : "revisions", x)}
          >
            {t(x.total ? "Test" : "Revision")} · {x.name || x.subject}
          </Btn>
        ))}
      {db.goals
        .filter((g) => g.start <= day && g.end >= day)
        .map((g) => (
          <GoalRow g={g} key={g.id} />
        ))}
    </>
  );
}
const range = (n) => Array.from({ length: n }, (_, i) => i);
const monday = (s) => shift(s, -((date(s).getDay() + 6) % 7));
export function Calendar({ home = false }) {
  let { db, t, s, today, locale, show, pref, p } = useApp(),
    [selected, select] = useState(today),
    [view, mode] = useState("Month"),
    [full, expand] = useState(false);
  let month = selected.slice(0, 7) + "-01",
    start = monday(view === "Month" ? month : selected),
    d = date(month),
    end = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
    n = view === "Week" ? 7 : Math.ceil((days(start, end) + 1) / 7) * 7;
  function move(i) {
    let when = date(month);
    if (view === "Month") when.setMonth(when.getMonth() + i);
    else if (view === "Year") when.setFullYear(when.getFullYear() + i);
    else {
      const next = shift(selected, view === "Week" ? i * 7 : i);
      if (valid(next)) select(next);
      return;
    }
    const last = new Date(when.getFullYear(), when.getMonth() + 1, 0).getDate();
    when.setDate(Math.min(date(selected).getDate(), last));
    if (valid(iso(when))) select(iso(when));
  }
  const active = db.goals.filter((g) => !g.archived);
  const lanes = [];
  for (const g of active
    .slice()
    .sort((a, b) => a.start.localeCompare(b.start))) {
    let l = lanes.find((row) => row.at(-1).end < g.start);
    if (l) l.push(g);
    else lanes.push([g]);
  }
  const visibleStart =
    view === "Year" ? selected.slice(0, 4) + "-01-01" : start;
  const visibleEnd =
    view === "Year" ? selected.slice(0, 4) + "-12-31" : shift(start, n - 1);
  const panel = (
    <Panel
      cls={"calendar " + (home && !full ? "mini " : "") + (p.cells || "normal")}
      title="Living calendar"
      icon={CalendarDays}
      extra={
        <div className="tools">
          <div className="segment">
            {["Month", "Week", "Day", "Year"].map((v) => (
              <Btn
                key={v}
                label={t(v)}
                aria-pressed={v === view}
                onClick={() => mode(v)}
              >
                {locale === "hi-IN"
                  ? { Month: "म", Week: "स", Day: "दि", Year: "व" }[v]
                  : t(v).slice(0, 1)}
              </Btn>
            ))}
          </div>
          <Btn
            label={t(full ? "Exit fullscreen" : "Fullscreen")}
            icon={full ? Minimize2 : Maximize2}
            onClick={() => expand(!full)}
          />
        </div>
      }
    >
      <div className="split dates">
        <div className="tools">
          <Btn
            icon={ChevronLeft}
            label={t("Previous")}
            onClick={() => move(-1)}
          />
          <b>
            {date(selected).toLocaleDateString(locale, {
              year: "numeric",
              month: view === "Year" ? undefined : "long",
              day: ["Day", "Week"].includes(view) ? "numeric" : undefined,
            })}
          </b>
          <Btn label={t("Next")} icon={ChevronRight} onClick={() => move(1)} />
        </div>
        <Btn onClick={() => select(today)}>{t("Today")}</Btn>
      </div>
      {(!home || full) && (
        <div className="tools">
          {view !== "Day" && (
            <Btn
              icon={Plus}
              className="primary"
              onClick={() => show("plan", { date: selected })}
            >
              {t("Plan study")}
            </Btn>
          )}
          <input
            aria-label={t("Choose date")}
            type="date"
            min="1000-01-01"
            max="9999-12-31"
            value={selected}
            onChange={(e) => {
              if (valid(e.target.value)) select(e.target.value);
            }}
          />
          <select
            value={p.cells || "normal"}
            aria-label={t("Density")}
            onChange={(e) => pref({ cells: e.target.value })}
          >
            {["compact", "normal", "expanded"].map((v) => (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </div>
      )}
      {view === "Day" ? (
        <Day day={selected} />
      ) : view === "Year" ? (
        <div className="months">
          {range(12).map((i) => {
            let a = new Date(d.getFullYear(), i, 1);
            return (
              <Btn
                className="outline"
                key={i}
                onClick={() => {
                  select(iso(a));
                  mode("Month");
                }}
              >
                {a.toLocaleDateString(locale, { month: "short" })} ·{" "}
                {fmt(
                  sum(
                    s.all.filter((x) => x.date.startsWith(iso(a).slice(0, 7))),
                  ),
                )}
              </Btn>
            );
          })}
        </div>
      ) : (
        <div className="datesGrid" style={{ "--rows": n / 7 }}>
          {range(7).map((i) => (
            <b key={i}>
              {date(shift(start, i)).toLocaleDateString(locale, {
                weekday: "short",
              })}
            </b>
          ))}
          {range(n).map((i) => {
            let a = shift(start, i),
              records = s.all.filter((x) => x.date === a),
              plans = [...db.plans, ...db.revisions, ...db.tests].filter(
                (x) => x.date === a,
              ),
              levels = lanes.map((l) =>
                l.find((g) => a >= g.start && a <= g.end),
              ),
              activity =
                records.length > 1 ? "Multiple" : records[0]?.type || "Study",
              symbol = p["glyph-" + activity] || activity,
              Glyph = Object.hasOwn(glyphs, symbol) ? glyphs[symbol] : BookOpen;
            return (
              <div
                key={a}
                className={
                  "cell " +
                  (a === today
                    ? "current "
                    : a === selected
                      ? "selectedDay "
                      : "") +
                  (view === "Month" && a.slice(0, 7) !== month.slice(0, 7)
                    ? "dim"
                    : "")
                }
              >
                <button
                  aria-label={a + " · " + fmt(sum(records))}
                  onClick={() => {
                    select(a);
                    show("day", a);
                  }}
                >
                  <span>
                    {+a.slice(-2)}
                    {plans.length > 0 && <Clock3 />}
                  </span>
                  {!!records.length && (
                    <small
                      title={
                        t(activity) +
                        " · " +
                        records.map((x) => x.subject).join(", ")
                      }
                    >
                      {p.cells === "expanded" && (
                        <Glyph aria-label={t(activity)} />
                      )}
                      {sum(records) < 60
                        ? fmt(sum(records))
                        : decimal(sum(records) / 60).toFixed(1) + "h"}
                    </small>
                  )}
                  {p.cells === "expanded" && (
                    <small>{records.map((x) => x.subject).join(", ")}</small>
                  )}
                </button>
                <div className="threads">
                  {levels.slice(0, 2).map((g, j) => {
                    if (!g) return null;
                    const bead = records.find((x) => x.goal === g.id),
                      Mark =
                        a === g.end
                          ? state(db, g, today) === "Completed"
                            ? Check
                            : Flag
                          : a === g.start
                            ? Target
                            : bead?.milestone
                              ? GraduationCap
                              : bead
                                ? BookOpen
                                : null;
                    return (
                      <button
                        key={j}
                        title={g.name}
                        aria-label={g.name + " " + a}
                        className="thread"
                        style={{ background: g.color, bottom: 4 + j * 8 }}
                        onClick={() => show("detail", g)}
                      >
                        {Mark && <Mark />}
                      </button>
                    );
                  })}
                  {levels.slice(2).some(Boolean) && <b>+</b>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {view !== "Day" && (
        <div className="legend">
          {active
            .filter((g) => g.end >= visibleStart && g.start <= visibleEnd)
            .map((g) => (
              <Btn key={g.id} onClick={() => show("detail", g)}>
                <Flag style={{ color: g.color }} />
                {g.name}
              </Btn>
            ))}
        </div>
      )}
    </Panel>
  );
  return full ? (
    <Dialog title="Calendar" onDismiss={() => expand(false)}>
      {panel}
    </Dialog>
  ) : (
    panel
  );
}
