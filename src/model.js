import { starterHabits, checkHabits } from "./habits.js";
import { problems, validRanges } from "./duration.js";
import { checkAcademic } from "./learning.js";
export const key = "lastbench.v1";
export const fresh = () => ({
  version: 2,
  syllabus: [],
  habits: starterHabits(),
  tests: [],
  mistakes: [],
  revisions: [],
  recalls: [],
  sessions: [],
  goals: [],
  plans: [],
  alarms: [],
  timer: null,
  target: 0,
  prefs: {},
});
export const pad = (n) => String(n).padStart(2, "0");
export const iso = (d = new Date()) =>
  [
    String(d.getFullYear()).padStart(4, "0"),
    pad(d.getMonth() + 1),
    pad(d.getDate()),
  ].join("-");
export const date = (s) => new Date(s + "T12:00:00");
export const shift = (s, n) => {
  const d = date(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const days = (s, t) => Math.round((date(t) - date(s)) / 86400000);
export const valid = (s) =>
  typeof s === "string" &&
  /^[1-9]\d{3}-\d\d-\d\d$/.test(s) &&
  iso(date(s)) === s;
export const norm = (s) => s.trim().toLowerCase();
export const uid = () =>
  crypto.randomUUID?.() || Date.now() + "-" + Math.random();
const sumMs = (a) =>
  a.reduce((s, x) => s + (x.ms ?? Math.round(x.minutes * 60000)), 0);
export const sum = (a) => sumMs(a) / 60000;
export const avg = (a) =>
  a.length ? a.reduce((s, x) => s + x.confidence, 0) / a.length : 0;
export const decimal = (n) => +n.toFixed(2);
export const hours = (n) => decimal(n / 60);
export function fmt(n) {
  const hi = globalThis.document?.documentElement.lang?.startsWith("hi");
  let s = Math.round(n * 60),
    h = Math.floor(s / 3600),
    m = Math.floor(s / 60) % 60;
  return (
    [
      h && h + (hi ? " घं" : "h"),
      m && m + (hi ? " मि" : "m"),
      s % 60 && (s % 60) + (hi ? " से" : "s"),
    ]
      .filter(Boolean)
      .join(" ") || (n > 0 ? "<1s" : hi ? "0 मि" : "0m")
  );
}
export function errors(x, today = iso()) {
  const e = {};
  if (!valid(x.date) || x.date > today)
    e.date = "Choose a valid date up to today.";
  if (typeof x.subject !== "string" || !x.subject.trim())
    e.subject = "Enter a subject.";
  if (
    x.ms != null
      ? !(
          Number.isSafeInteger(x.ms) &&
          x.ms > 0 &&
          x.ms <= 93600000 &&
          x.minutes === x.ms / 60000 &&
          validRanges(x)
        )
      : !Number.isInteger(x.minutes) || x.minutes < 1 || x.minutes > 1440
  )
    e.minutes = "Enter 1 to 1,440 whole minutes.";
  if (!Number.isInteger(x.confidence) || x.confidence < 1 || x.confidence > 5)
    e.confidence = "Choose a rating from 1 to 5.";
  return e;
}
export function filter(a, { q = "", subject = "", start = "", end = "" } = {}) {
  return a
    .filter(
      (x) =>
        (!subject || norm(subject) === norm(x.subject)) &&
        (!start || x.date >= start) &&
        (!end || x.date <= end) &&
        [x.subject, x.chapter, x.topic].some((s) =>
          norm(s || "").includes(norm(q)),
        ),
    )
    .sort((x, y) => y.date.localeCompare(x.date) || y.created - x.created);
}
export function group(a, by) {
  const m = new Map();
  for (const x of a) {
    const k = by(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return [...m];
}
export function stats(db, today = iso()) {
  const all = filter(db.sessions),
    week = filter(all, { start: shift(today, -6), end: today }),
    // Compare in timer milliseconds so decimal hours cannot leave a phantom gap.
    targetMs = Math.round(db.target * 3600000),
    totalMs = sumMs(week),
    total = totalMs / 60000,
    left = Math.max(0, targetMs - totalMs) / 60000,
    rounded = targetMs ? decimal((100 * totalMs) / targetMs) : 0,
    pct = left > 0 && rounded === 100 ? 99.99 : rounded;
  const minutesBySubject = new Map(
    group(week, (x) => norm(x.subject)).map(([k, a]) => [k, sum(a)]),
  );
  const subjects = group(all, (x) => norm(x.subject))
    .map(([k, a]) => ({
      key: k,
      name: a[0].subject,
      minutes: minutesBySubject.get(k) || 0,
      confidence: avg(a),
      latest: a[0].confidence,
      lowest: a.reduce((min, row) => Math.min(min, row.confidence), Infinity),
      count: a.length,
      gap: days(a[0].date, today),
    }))
    .sort((a, b) => b.minutes - a.minutes);
  const min = subjects.reduce((low, x) => Math.min(low, x.lowest), Infinity),
    weak = subjects.filter((x) => x.lowest === min);
  const alerts = subjects.filter((x) => x.gap >= 3);
  return {
    all,
    week,
    total,
    left,
    pct,
    subjects,
    weak,
    alerts,
    confidence: avg(all),
    todayMinutes: sum(filter(all, { start: today, end: today })),
  };
}
export const goalMinutes = (db, g) =>
  sum(
    db.sessions.filter(
      (x) => x.goal === g.id && x.date >= g.start && x.date <= g.end,
    ),
  );
export function readStore(raw, local = false) {
  const d = JSON.parse(raw),
    str = (x) => typeof x === "string",
    num = Number.isFinite;
  if (
    ![1, 2].includes(d.version) ||
    !num(d.target) ||
    d.target < 0 ||
    d.target > 168 ||
    !d.prefs ||
    typeof d.prefs !== "object" ||
    Array.isArray(d.prefs)
  )
    throw Error();
  if (d.version === 1) {
    Object.assign(d, {
      version: 2,
      syllabus: [],
      tests: [],
      mistakes: [],
      revisions: [],
      recalls: [],
    });
    for (const x of d.plans)
      if (d.sessions.some((y) => y.planId === x.id)) x.done = true;
  }
  if (d.habits === undefined) d.habits = starterHabits();
  checkHabits(d.habits, local ? null : iso());
  for (const k of [
    "sessions",
    "plans",
    "goals",
    "alarms",
    "syllabus",
    "tests",
    "mistakes",
    "revisions",
    "recalls",
  ]) {
    const a = d[k];
    if (!Array.isArray(a) || new Set(a.map((x) => x.id)).size !== a.length)
      throw Error();
    for (const x of a) {
      if (
        !str(x.id) ||
        !x.id ||
        Object.values(x).some(
          (v) => !["string", "number", "boolean"].includes(typeof v),
        )
      )
        throw Error();
      if (
        k === "sessions" &&
        (Object.keys(errors(x, local ? "9999-12-31" : iso())).length ||
          !num(x.created) ||
          [
            "topic",
            "chapter",
            "notes",
            "goal",
            "type",
            "milestone",
            "planId",
          ].some((f) => x[f] != null && !str(x[f])))
      )
        throw Error();
      if (
        k === "goals" &&
        (!str(x.name) ||
          !x.name.trim() ||
          !valid(x.start) ||
          !valid(x.end) ||
          x.start > x.end ||
          !num(x.hours) ||
          x.hours <= 0 ||
          !str(x.milestones))
      )
        throw Error();
      if (k === "plans" && (!valid(x.date) || !str(x.name))) throw Error();
      if (x.reminderId !== undefined && !str(x.reminderId)) throw Error();
      if (k === "alarms" && (!num(x.at) || !str(x.name))) throw Error();
    }
  }
  if (
    d.timer !== null &&
    (!d.timer ||
      !str(d.timer.id) ||
      !str(d.timer.goal) ||
      !str(d.timer.topic) ||
      d.timer.limit < 0 ||
      d.timer.elapsed < 0 ||
      d.timer.start < 0 ||
      !num(d.timer.elapsed) ||
      !num(d.timer.start) ||
      !num(d.timer.limit) ||
      !str(d.timer.subject) ||
      [
        "notes",
        "chapter",
        "objective",
        "unit",
        "planId",
        "revision",
        "type",
      ].some((k) => d.timer[k] != null && !str(d.timer[k])) ||
      (!local &&
        (d.timer.mode === "Stopwatch"
          ? d.timer.limit !== 0
          : d.timer.limit === 0)) ||
      !["Pomodoro", "Stopwatch", "Countdown"].includes(d.timer.mode))
  )
    throw Error();
  for (const [k, v] of Object.entries(d.prefs))
    if (
      k === "order"
        ? !Array.isArray(v) || !v.every(str)
        : !["string", "boolean", "number"].includes(typeof v)
    )
      throw Error();
  const pref = d.prefs;
  if (
    (pref.density &&
      !["compact", "normal", "expanded"].includes(pref.density)) ||
    (pref.lang && !["en", "mix", "hi"].includes(pref.lang)) ||
    (pref.volume != null &&
      (!num(pref.volume) || pref.volume < 0 || pref.volume > 100))
  )
    throw Error();
  if (
    d.timer &&
    (!d.timer.id ||
      (!local &&
        (d.timer.elapsed > 366 * 86400000 ||
          (d.timer.start && d.timer.start < Date.now() - 366 * 86400000) ||
          (d.timer.ranges &&
            JSON.parse(d.timer.ranges).some(
              ([l, h]) => h > (d.timer.start || Date.now()),
            )))))
  )
    throw Error();
  if (
    pref.order &&
    (pref.order.length !== 5 ||
      new Set(pref.order).size !== 5 ||
      !pref.order.every((k) =>
        [
          "Study analytics",
          "Subject snapshot",
          "History & journey",
          "Weakest subject",
          "Confidence trend",
        ].includes(k),
      ))
  )
    throw Error();
  if (pref.mode && !["Pomodoro", "Stopwatch", "Countdown"].includes(pref.mode))
    throw Error();
  for (const k of ["Pomodoro", "Countdown"])
    if (
      pref[k] !== undefined &&
      (!Number.isInteger(pref[k]) || pref[k] < 1 || pref[k] > 1440)
    )
      throw Error();
  for (const g of d.goals)
    if (
      !["Flag", "Book", "Lab", "Target"].includes(g.glyph) ||
      !/^#[0-9a-f]{6}$/i.test(g.color) ||
      g.hours > 100000
    )
      throw Error();
  for (const x of d.plans)
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) throw Error();
  for (const x of d.sessions)
    if (
      x.type &&
      ![
        "Study",
        "New topic",
        "Revision",
        "Practice",
        "Test",
        "Rest day",
      ].includes(x.type)
    )
      throw Error();
  const timerIDs = new Set();
  for (const x of d.sessions) {
    if (x.timerId) {
      const k = JSON.stringify([x.timerId, x.date]);
      if (timerIDs.has(k) || x.timerId === d.timer?.id) throw Error();
      timerIDs.add(k);
    }
    if ((x.ranges && x.ms == null) || (x.ms != null && !x.ranges))
      throw Error();
  }
  if (!local && problems(d.sessions).size) throw Error("conflicts");
  if (
    d.timer &&
    (!Number.isSafeInteger(d.timer.elapsed) ||
      !Number.isSafeInteger(d.timer.start) ||
      !Number.isSafeInteger(d.timer.limit) ||
      d.timer.limit > 86400000 ||
      (d.timer.limit && d.timer.elapsed > d.timer.limit) ||
      (d.timer.ranges && !validRanges({ ...d.timer, ms: d.timer.elapsed })) ||
      (!local && d.timer.start > Date.now()))
  )
    throw Error();
  checkAcademic(d, local);
  return d;
}
