import React from "react";
import { useApp, Btn, Panel } from "./core";
import { fmt, days, shift, sum, decimal, goalMinutes } from "./model";
import {
  forecast,
  overdue,
  active,
  workload,
  remainingWork,
  windowFor,
  trends,
} from "./learning";
import { Bell, ChevronRight, X, Target } from "lucide-react";
export function Outlook({ g }) {
  const { db, t, today } = useApp();
  const f = forecast(db, g, today);
  if (g.paused || g.done || !f.remaining || g.archived || g.end < today)
    return null;
  return (
    <div className="hint">
      <b>{t("Workload estimate")}</b>
      <div className="numbers">
        {[
          ["Available days", f.available],
          ["Suggested daily study", f.available ? fmt(f.required) : "—"],
          ["Recent daily average", fmt(f.recent)],
          ["Shortfall", f.reliable && f.available ? fmt(f.shortage) : "—"],
        ].map(([l, v]) => (
          <div key={l}>
            <small>{t(l)}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p>
        {days(today, g.end)} {t(days(today, g.end) === 1 ? "day" : "days")} ·{" "}
        {t("Remaining chapters")} · {f.chapters} / {t("Revision")} ·{" "}
        {f.revisions} / {t("Upcoming tests")} · {f.tests}
      </p>
      {f.finish ? (
        <p>
          {t("Estimated finish")} · {f.finish}{" "}
          {f.finish > g.end &&
            " · +" +
              days(g.end, f.finish) +
              " " +
              t(days(g.end, f.finish) === 1 ? "day" : "days")}
        </p>
      ) : (
        !f.reliable && <p>{t("Log study on two days for a pace estimate.")}</p>
      )}
      {f.risk && (
        <p>
          {t("Workload exceeds availability. Revisit your hours or deadline.")}
        </p>
      )}
      <small>
        {t(
          "Based on linked time over seven days. This does not predict marks.",
        )}
      </small>
    </div>
  );
}
export function Insights({ compact = false }) {
  const { db, p, s, t, today, show, go, pref } = useApp();
  const rows = [];
  function add(title, text, action, fn) {
    const key = "dismiss-" + title + text;
    if (p[key] !== today) rows.push({ title, text, action, fn, key });
  }
  // Reserve space for the rolling target and subject gaps
  // before optional planning suggestions fill the three-row Today card.
  const gaps = [...s.alerts].sort((a, b) => b.gap - a.gap);
  const coverage = (x) =>
    add("Coverage gap", t("gap", x.name, x.gap), "Log study", () =>
      show("entry", { subject: x.name }),
    );
  add(
    "Weekly target",
    !db.target
      ? t("Set a weekly target to track your progress.")
      : s.left
        ? t("short", fmt(s.left))
        : t("Weekly target reached. Well done!"),
    "Set weekly target",
    () => show("weekly"),
  );
  gaps.forEach(coverage);
  const rev = db.revisions.filter((x) => x.date <= today);
  if (rev.length)
    add(
      "Revision",
      rev.length +
        " · " +
        t("Due today") +
        " / " +
        t("Overdue") +
        " · " +
        rev.sort((a, b) => a.date.localeCompare(b.date))[0].date,
      "Mark revised",
      () => go("Revision"),
    );
  const missed = db.plans.filter((x) => overdue(x, today, db.timer)),
    todayPlan = db.plans.filter((x) => x.date === today && !x.skipped);
  if (missed.length)
    add(
      "Missed",
      missed.length + " · " + fmt(remainingWork(missed)) + " " + t("remaining"),
      "Recovery mode",
      () => show("recover"),
    );
  const extra = workload(todayPlan) - windowFor(p, today).budget;
  if (extra > 0)
    add(
      "Over capacity",
      "+" + fmt(extra) + " · " + t("Today"),
      "Timetable",
      () => go("Timetable"),
    );
  if (p.examDate && days(today, p.examDate) >= 0)
    add(
      "Exam date",
      (p.exam || "") +
        " · " +
        days(today, p.examDate) +
        " " +
        t(days(today, p.examDate) === 1 ? "day" : "days"),
      "Syllabus",
      () => go("Syllabus"),
    );
  for (let g of [...db.goals].sort((a, b) => a.end.localeCompare(b.end))) {
    if (g.archived || g.paused) continue;
    const f = forecast(db, g, today);
    if (!f.remaining)
      add(
        "Completed",
        g.name + " · " + fmt(goalMinutes(db, g)),
        "Goal details",
        () => show("detail", g),
      );
    else if (g.end < today)
      add(
        "Expired",
        g.name + " · " + fmt(f.remaining) + " " + t("remaining"),
        "Edit goal",
        () => show("goal", g),
      );
    else
      add(
        f.risk ? "Over capacity" : "Suggested daily study",
        g.name +
          " · " +
          g.end +
          " · " +
          (f.available
            ? fmt(f.required) +
              " × " +
              f.available +
              " " +
              t(f.available === 1 ? "day" : "days")
            : t("Check available days")),
        "Goal details",
        () => show("detail", g),
      );
  }
  const gap = s.all.length && days(s.all[0].date, today);
  if (gap >= 3)
    add(
      "Study gap",
      gap + " " + t("days") + " · " + t("Start with 15 minutes."),
      "Start focus",
      () => (db.timer ? go("Focus") : show("start", { duration: 15 })),
    );
  for (const { a, x, delta } of trends(db))
    if (a.length >= 3 && delta < 0)
      add(
        "Test performance",
        x.subject + " · " + x.chapter + " " + delta + " pp",
        "Tests",
        () => go("Tests"),
      );
  if (!s.subjects.some((x) => ["science", "विज्ञान"].includes(x.key)))
    add("Science", t("No Science sessions recorded yet."), "Log study", () =>
      show("entry", { subject: "Science" }),
    );
  return (
    <Panel
      title="Smart alerts"
      icon={Bell}
      cls="alerts"
      extra={
        compact && (
          <Btn onClick={() => show("alerts")}>
            {t("View all")} ({rows.length})<ChevronRight />
          </Btn>
        )
      }
    >
      {!rows.length && <small>{t("All caught up.")}</small>}
      {rows
        .slice(0, compact ? 3 : undefined)
        .map(({ title, text, action, fn, key }, i) => (
          <div className="advice" key={key + i}>
            <button onClick={fn}>
              <span>
                <b>{t(title)}</b> · {text}
                <small>{t(action)} →</small>
              </span>
            </button>
            <Btn
              icon={X}
              label={t("Dismiss for today")}
              onClick={() => pref({ [key]: today })}
            />
          </div>
        ))}
    </Panel>
  );
}
export function Review() {
  const { s, t, today, db } = useApp();
  const last = sum(
    s.all.filter(
      (x) => x.date >= shift(today, -13) && x.date < shift(today, -6),
    ),
  );
  const n = new Set(s.week.map((x) => x.date)).size;
  return (
    <Panel title="Weekly review" icon={Target}>
      <div className="numbers">
        {[
          ["Last 7 days", fmt(s.total)],
          ["Previous week", fmt(last)],
          ["Study days", n + "/7"],
          ["Recent daily average", fmt(s.total / 7)],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{t(k)}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p>
        {t("Due today")} · {db.revisions.filter((x) => x.date === today).length}{" "}
        · {t("Open mistake")} · {db.mistakes.filter((x) => !x.resolved).length}
      </p>
    </Panel>
  );
}
