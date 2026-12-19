import {
  iso,
  date,
  shift,
  days,
  goalMinutes,
  norm,
  uid,
  sum,
  decimal,
  avg,
  valid,
  pad,
  group,
} from "./model.js";
export const words = (s) =>
  String(s || "")
    .split(/[,\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
export const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(-2);
export const clock = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
export const length = (x) => x.duration || 30;
export const orderDate = (a, b) =>
  a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || "");
export const active = (x) => !x.done && !x.skipped;
export const overdue = (x, today, timer = null) =>
  active(x) &&
  (!timer?.planId || x.id !== timer.planId) &&
  (x.date < today ||
    (x.deadline && x.deadline < today) ||
    (x.date === today &&
      mins(x.time) + length(x) <= mins(new Date().toTimeString().slice(0, 5))));
export const identity = (x) =>
  [x.subject, x.chapter, x.topic].map((k) => norm(k || "")).join("|");
export const label = (x) =>
  [x.subject, x.chapter, x.topic].filter(Boolean).join(" · ");
export const upsert = (a, x) => [x, ...a.filter((y) => y.id !== x.id)];
export function objective(x) {
  return {
    subject: x.subject || x.name,
    chapter: x.chapter || "",
    topic: x.topic || "",
    goal: x.goal || "",
    planId: x.planId || "",
    unit: x.unit || "",
    revision: x.revision || "",
    type: x.type || "Study",
  };
}
const timeOK = (v) =>
  typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export function blockError(a, x) {
  if (
    !timeOK(x.time) ||
    !valid(x.date) ||
    !Number.isInteger(length(x)) ||
    length(x) < 1 ||
    mins(x.time) + length(x) > 1440 ||
    (x.deadline && (!valid(x.deadline) || x.date > x.deadline))
  )
    return "Check the deadline and end time.";
  if (
    !x.skipped &&
    a.some(
      (y) =>
        !y.skipped &&
        x.id !== y.id &&
        x.date === y.date &&
        mins(x.time) < mins(y.time) + length(y) &&
        mins(y.time) < mins(x.time) + length(x),
    )
  )
    return "This time overlaps another task.";
}
export function windowFor(p, d, live = false) {
  let start = mins(p.begin || "09:00"),
    end = mins(p.finish || "21:00");
  let off =
    !(p.weekdays ?? "1234560").includes(String(date(d).getDay())) ||
    words(p.holidays).includes(d);
  if (live && d === iso())
    start = Math.max(start, mins(new Date().toTimeString().slice(0, 5)) + 1);
  return {
    start,
    end,
    budget: off ? 0 : Math.max(0, Math.min(p.daily || 120, end - start)),
  };
}
export const workload = (a) => a.reduce((n, x) => n + length(x), 0);
export const remainingWork = (a) =>
  a.reduce((n, x) => n + ((x.partial && x.left) || length(x)), 0);
export const priority = (x) =>
  ({ High: 3, Normal: 2, Low: 1 })[x.priority] || 2;
export function allocate(db, items, start, n, reduce = false) {
  const queue = items
    .map((x) => ({ ...x, left: length(x) }))
    .sort(
      (a, b) =>
        (a.deadline || "9999").localeCompare(b.deadline || "9999") ||
        priority(b) - priority(a),
    );
  const blocks = [],
    provided = new Set(items.map((x) => x.id));
  const fixed = db.plans.filter((x) => !provided.has(x.id) && !x.skipped);
  const slots = [];
  for (let i = 0; i < n; i++) {
    const d = shift(start, i),
      { start: s, end, budget } = windowFor(db.prefs, d, true);
    const existing = fixed.filter((x) => x.date === d).sort(orderDate);
    let available = Math.min(
      budget,
      windowFor(db.prefs, d).budget -
        Math.max(
          workload(existing),
          Math.ceil(sum(db.sessions.filter((x) => x.date === d))),
        ),
    );
    let cursor = s;
    const holes = [];
    for (const x of existing) {
      const l = mins(x.time);
      if (l > cursor + 5) holes.push([cursor, Math.min(end, l - 5)]);
      cursor = Math.max(cursor, l + length(x) + 5);
    }
    if (cursor < end) holes.push([cursor, end]);
    if (available > 0 && holes.length) slots.push({ d, available, holes });
  }
  let remaining = workload(items);
  slots.forEach(({ d, available, holes }, i) => {
    let cap = Math.min(
      available,
      reduce ? 30 : Infinity,
      Math.max(
        Math.min(30, queue.find((x) => x.left > 0)?.left || 0),
        Math.ceil(remaining / (slots.length - i)),
        queue
          .filter((x) => x.deadline && x.deadline <= d)
          .reduce((s, x) => s + x.left, 0),
      ),
    );
    for (let [l, h] of holes) {
      while (cap > 0 && l < h) {
        const x = queue.find(
          (x) => x.left > 0 && (!x.deadline || x.deadline >= d),
        );
        if (!x) break;
        const size = Math.min(50, x.left, h - l, cap);
        if (size < Math.min(10, x.left)) break;
        let { left, ...task } = x;
        blocks.push({
          ...task,
          id: left === length(x) ? x.id : uid(),
          origin: x.id,
          date: d,
          time: clock(l),
          duration: size,
          rescheduled: true,
          reminderId: uid(),
        });
        l += size + 5;
        cap -= size;
        x.left -= size;
        remaining -= size;
      }
    }
  });
  const rest = queue
    .filter((x) => x.left)
    .map(({ left, ...x }) => ({
      ...x,
      id: left === length(x) ? x.id : uid(),
      duration: left,
    }));
  return { blocks, rest, remaining };
}
export const intervals = (p) => words(p.intervals || "1,3,7,14,30").map(Number);
export const validSteps = (a) =>
  a.length > 0 &&
  a.length <= 12 &&
  a.every(
    (x, i) => Number.isInteger(x) && x > 0 && x <= 365 && (!i || x > a[i - 1]),
  );
export function nextReview(p, x, rating, today) {
  const steps = intervals(p);
  let stage = Math.min(
    steps.length - 1,
    Math.max(
      0,
      (x.stage || 0) +
        ({ Forgot: -2, Difficult: -1, Good: 1, Easy: 2 }[rating] || 0),
    ),
  );
  let delay =
    rating === "Forgot"
      ? 1
      : rating === "Difficult"
        ? Math.min(2, steps[stage])
        : steps[stage];
  return {
    ...x,
    stage,
    date: shift(today, delay),
    delay,
    rating,
    reminderId: uid(),
  };
}
export function schedule(db, x, today) {
  if (db.revisions.some((r) => identity(r) === identity(x)))
    return db.revisions;
  let r = {
    ...objective(x),
    id: uid(),
    stage: 0,
    remind: true,
    type: "Revision",
    source: x.id || "",
  };
  r = nextReview(db.prefs, r, "", today);
  for (
    let i = 0;
    i < 30 && db.revisions.filter((y) => y.date === r.date).length >= 4;
    i++
  ) {
    r.date = shift(r.date, 1);
    r.delay++;
  }
  return [r, ...db.revisions];
}
export function testError(x) {
  if (
    ![x.total, x.correct, x.wrong, x.blank].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    !x.total ||
    x.correct + x.wrong + x.blank !== x.total
  )
    return "Question counts must add up to the total.";
  if (
    ![x.max, x.marks, x.penalty, x.taken].every(Number.isFinite) ||
    x.taken <= 0 ||
    x.taken > 1440 ||
    x.max <= 0 ||
    x.penalty < 0 ||
    x.marks > x.max ||
    x.marks < -x.penalty * x.wrong ||
    (!x.correct && x.marks > 0) ||
    x.marks + x.penalty * x.wrong > x.max + 1e-8
  )
    return "Check marks, penalties and time.";
}
export function scores(x) {
  let tried = x.correct + x.wrong;
  return {
    pct: decimal((x.marks * 100) / x.max),
    accuracy: tried ? decimal((x.correct * 100) / tried) : null,
    attempt: decimal((tried * 100) / x.total),
    seconds: tried ? decimal((x.taken * 60) / tried) : null,
  };
}
export function trends(db) {
  return group(
    [...db.tests].sort(orderDate),
    (x) => identity(x) + "|" + x.difficulty,
  ).map(([k, a]) => ({
    k,
    a,
    x: a.at(-1),
    delta:
      a.length >= 2
        ? decimal(scores(a.at(-1)).pct - scores(a.at(-2)).pct)
        : null,
  }));
}
export function evidence(db, x) {
  const same = (y) =>
    norm(x.subject || "") === norm(y.subject || "") &&
    (!x.chapter || norm(x.chapter) === norm(y.chapter || "")) &&
    (!x.topic || norm(x.topic) === norm(y.topic || ""));
  const recent = db.sessions.filter(same).sort(orderDate).slice(-5);
  const exams = db.tests
    .filter((y) => same({ ...y, topic: x.topic }))
    .sort(orderDate)
    .slice(-3)
    .map(scores)
    .filter((s) => s.accuracy !== null);
  const misses = db.mistakes.filter((y) => same(y) && !y.resolved).length;
  const hard = db.recalls
    .filter(same)
    .sort(orderDate)
    .slice(-3)
    .filter((y) => ["Difficult", "Forgot"].includes(y.rating)).length;
  const hints = [];
  if (recent.length && avg(recent) < 3) hints.push("Low recent confidence");
  if (
    exams.length >= 2 &&
    exams.reduce((s, x) => s + x.accuracy, 0) / exams.length < 65
  )
    hints.push("Low test accuracy");
  if (misses >= 2) hints.push("Repeated mistakes");
  if (hard >= 2) hints.push("Difficult recall");
  return { hints, strong: recent.length >= 3 && hints.length >= 2 };
}
export function recommend(db, today, time, energy) {
  let candidates = [];
  const latest = new Map();
  for (const session of db.sessions) {
    const name = norm(session.subject);
    if (!latest.has(name) || session.date > latest.get(name).date)
      latest.set(name, session);
  }
  const add = (x, why, weight) => {
    const y = objective(x);
    if (!y.subject) return;
    const signals = evidence(db, y).hints;
    const recent = latest.get(norm(y.subject));
    const gap = recent ? days(recent.date, today) : 0;
    const deadline =
      x.deadline ||
      db.goals.find((g) => g.id === x.goal)?.end ||
      db.prefs.examDate;
    const urgent =
      deadline && days(today, deadline) >= 0 && days(today, deadline) <= 7;
    const hard =
      words(db.prefs.difficult).some((s) => norm(s) === norm(y.subject)) ||
      x.difficulty === "Hard";
    const fit =
      (energy === "Low energy" && !hard) || (energy === "High energy" && hard);
    let reasons = [
      why,
      ...signals,
      urgent ? "Deadline this week" : "",
      gap >= 3 ? "Coverage gap" : "",
      hard ? "Difficult subject" : "",
      fit ? energy : "",
      x.priority === "High" ? "High priority" : "",
    ].filter(Boolean);
    candidates.push({
      ...y,
      title: x.name || x.activity || x.type || "Study",
      duration: Math.min(time, (x.partial && x.left) || x.duration || time),
      criteria: x.criteria,
      why: reasons,
      score:
        weight +
        signals.length * 7 +
        Math.min(10, gap) +
        (urgent ? 16 : 0) +
        (fit ? 8 : 0) +
        priority(x) * 4 +
        (hard ? 3 : 0) +
        (length(x) <= time ? 6 : 0),
    });
  };
  for (const x of db.revisions)
    if (x.date <= today)
      add(
        { ...x, revision: x.id, planId: "", type: "Revision", duration: 15 },
        x.date < today ? "Overdue revision" : "Due today",
        55 + Math.min(20, days(x.date, today)),
      );
  for (const x of db.plans.filter(active).sort(orderDate))
    if (x.date <= today)
      add(
        { ...x, planId: x.id },
        overdue(x, today, db.timer) ? "Missed" : "Today’s plan",
        overdue(x, today, db.timer) ? 50 : 44,
      );
  for (const x of db.mistakes.filter((x) => !x.resolved))
    add({ ...x, type: "Practice", criteria: x.question }, "Open mistake", 35);
  for (const x of db.syllabus)
    if (!x.archived && x.stage !== "Completed")
      add({ ...x, unit: x.id }, x.stage || "Not started", 24);
  for (const g of db.goals)
    if (
      !g.done &&
      !g.paused &&
      !g.archived &&
      g.start <= today &&
      g.end >= today &&
      goalMinutes(db, g) < g.hours * 60
    )
      add({ ...g, goal: g.id }, "Active goal", 22);
  for (const name of new Set([
    ...words(db.prefs.subjects),
    ...db.sessions.map((x) => x.subject),
  ]))
    add({ subject: name, type: "Revision" }, "Subject review", 10);
  let seen = new Set();
  return candidates
    .sort((a, b) => b.score - a.score)
    .filter((x) => {
      let k = identity(x) + x.title;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 3);
}
export function forecast(db, g, today) {
  const sessions = db.sessions.filter(
    (x) =>
      x.goal === g.id &&
      x.date >= g.start &&
      x.date <= g.end &&
      x.date >= shift(today, -6) &&
      x.date <= today,
  );
  const units = db.syllabus.filter(
    (x) => x.goal === g.id && !x.archived && x.stage !== "Completed",
  );
  const remaining = g.done ? 0 : Math.max(0, g.hours * 60 - goalMinutes(db, g));
  const start = g.start > today ? g.start : today;
  const span = days(start, g.end) + 1;
  let available = 0,
    capacity = 0;
  const used = new Map(
    group(db.sessions, (x) => x.date).map(([k, a]) => [k, sum(a)]),
  );
  if (span > 0 && span <= 3660)
    for (let i = 0; i < span; i++) {
      const d = shift(start, i);
      const { budget } = windowFor(db.prefs, d, true);
      let m = Math.min(
        budget,
        Math.max(0, windowFor(db.prefs, d).budget - (used.get(d) || 0)),
      );
      if (m > 0) {
        available++;
        capacity += m;
      }
    }
  const recent = sum(sessions) / 7;
  const required = available ? Math.ceil(remaining / available) : 0;
  const recentDays = Array.from({ length: 7 }, (_, i) =>
    shift(today, -i),
  ).filter((d) => windowFor(db.prefs, d).budget > 0 || used.has(d)).length;
  const activePace = recentDays ? sum(sessions) / recentDays : 0;
  const shortage = available
    ? Math.max(0, Math.ceil(remaining / available - activePace))
    : 0;
  const reliable = new Set(sessions.map((x) => x.date)).size >= 2;
  let finish = null;
  if (reliable && remaining && available) {
    let left = remaining;
    for (let i = 0; i < 3660 && left > 0; i++) {
      const d = shift(start, i),
        { budget } = windowFor(db.prefs, d, true);
      left -= Math.min(
        budget,
        Math.max(0, windowFor(db.prefs, d).budget - (used.get(d) || 0)),
        activePace,
      );
      if (left <= 0) finish = d;
    }
  }
  return {
    available,
    remaining,
    recent,
    required,
    shortage,
    reliable,
    finish,
    risk: capacity < remaining,
    chapters: new Set(
      units.filter((x) => x.chapter).map((x) => x.subject + "|" + x.chapter),
    ).size,
    tests: db.plans.filter(
      (x) =>
        x.goal === g.id && active(x) && x.date >= today && x.type === "Test",
    ).length,
    revisions: db.revisions.filter((x) => x.goal === g.id).length,
  };
}
export function checkAcademic(db, local) {
  const p = db.prefs;
  if (db.demo !== undefined && typeof db.demo !== "boolean") throw Error();
  if (
    !validSteps(intervals(p)) ||
    ((p.begin != null || p.finish != null) &&
      (!timeOK(p.begin) || !timeOK(p.finish) || p.begin >= p.finish)) ||
    (p.daily != null &&
      (!Number.isInteger(p.daily) || p.daily < 1 || p.daily > 1440)) ||
    (p.weekdays != null && !/^[0-6]{1,7}$/.test(p.weekdays)) ||
    (p.examDate && !valid(p.examDate)) ||
    words(p.holidays).some((x) => !valid(x))
  )
    throw Error();
  for (const f of [
    "weekdays",
    "subjects",
    "difficult",
    "holidays",
    "exam",
    "name",
    "intervals",
    "lang",
    "atmos",
  ])
    if (p[f] != null && typeof p[f] !== "string") throw Error();
  for (const k of [
    "plans",
    "syllabus",
    "tests",
    "mistakes",
    "recalls",
    "revisions",
    "goals",
    "sessions",
  ])
    for (const x of db[k]) {
      for (const f of [
        "subject",
        "chapter",
        "topic",
        "notes",
        "name",
        "goal",
        "activity",
        "difficulty",
        "stageName",
        "exam",
        "unit",
        "category",
        "question",
        "criteria",
        "deadline",
        "type",
      ])
        if (x[f] != null && typeof x[f] !== "string") throw Error();
      if (
        (x.left != null &&
          (!Number.isInteger(x.left) || x.left < 0 || x.left > 1440)) ||
        (x.deadline && !valid(x.deadline))
      )
        throw Error();
      if (
        ["tests", "mistakes", "recalls", "revisions", "syllabus"].includes(k)
      ) {
        if (
          !x.subject?.trim() ||
          (k !== "syllabus" &&
            (!valid(x.date) || (!local && k !== "revisions" && x.date > iso())))
        )
          throw Error();
      }
      if (k === "tests" && (!x.name?.trim() || testError(x))) throw Error();
      if (k === "mistakes" && (!x.question?.trim() || !x.mistake || !x.fix))
        throw Error();
      if (
        k === "syllabus" &&
        (!Number.isFinite(x.hours) ||
          x.hours < 0 ||
          typeof x.stage !== "string")
      )
        throw Error();
      if (k === "revisions" && (!Number.isInteger(x.stage) || x.stage < 0))
        throw Error();
      if (
        k === "plans" &&
        (!x.name.trim() ||
          (x.duration != null &&
            (!Number.isInteger(x.duration) ||
              x.duration < 1 ||
              x.duration > 1440)) ||
          (!local && blockError([], x)))
      )
        throw Error();
    }
  if (!local) {
    const duplicate = (rows, signature) =>
      new Set(rows.map(signature)).size < rows.length;
    if (
      duplicate(db.tests, (x) =>
        JSON.stringify([x.date, norm(x.name), identity(x)]),
      ) ||
      duplicate(db.sessions, (x) =>
        JSON.stringify([
          x.date,
          x.created,
          x.subject,
          x.minutes,
          x.confidence,
          x.topic,
          x.chapter,
          x.notes,
          x.goal,
          x.ranges,
        ]),
      )
    )
      throw Error();
    const ordered = db.plans.filter((x) => !x.skipped).sort(orderDate);
    for (let i = 1; i < ordered.length; i++)
      if (blockError([ordered[i - 1]], ordered[i])) throw Error();
  }
  if (new Set(db.revisions.map(identity)).size !== db.revisions.length)
    throw Error();
  for (const a of db.alarms)
    if (!Number.isFinite(+new Date(a.at)) || !a.name.trim()) throw Error();
}
