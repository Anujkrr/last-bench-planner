import test from "node:test";
import assert from "node:assert/strict";
import { iso, shift, readStore, fresh, fmt, sum, uid } from "../src/model.js";
import {
  pause,
  prepare,
  midnight,
  dayLimit,
  problems,
  splitSession,
} from "../src/duration.js";
import {
  forecast,
  nextReview,
  allocate,
  workload,
  blockError,
  scores,
  testError,
  trends,
  schedule,
  recommend,
  windowFor,
  overdue,
} from "../src/learning.js";
const today = "2026-01-14",
  now = midnight(today) + 600000;
const x = {
  id: "a",
  date: shift(today, -1),
  subject: "भौतिकी",
  minutes: 1440,
  confidence: 3,
  created: 1,
};
test("Total, today, edits, historical conflicts and restore", () => {
  const b = { ...x, id: "b", minutes: 60 };
  assert.ok(prepare(b, [x], now).err);
  assert.ok(prepare({ ...b, date: today }, [], now).err);
  assert.ok(prepare({ ...b, date: today, minutes: 10 }, [], now).sessions);
  assert.equal(prepare({ ...x, minutes: 1430 }, [x], now).sessions.length, 1);
  const raw = JSON.stringify({ ...fresh(), version: 1, sessions: [x, b] });
  assert.throws(() => readStore(raw));
  const d = readStore(raw, true);
  assert.equal(d.version, 2);
  assert.equal(d.sessions.length, 2);
  assert.equal(problems(d.sessions).size, 1);
  assert.throws(() =>
    readStore(JSON.stringify({ ...fresh(), sessions: [x, x] })),
  );
  assert.throws(() =>
    readStore(
      JSON.stringify({ ...fresh(), tests: [{ id: "a", date: today }] }),
    ),
  );
});
test("Cross midnight, exact intervals, overlap, future end", () => {
  const a = prepare({ ...x, at: "23:50", minutes: 15 }, [], now).sessions;
  assert.deepEqual(
    a.map((x) => x.minutes),
    [10, 5],
  );
  assert.ok(prepare({ ...x, id: "b", at: "23:45", minutes: 15 }, a, now).err);
  assert.ok(
    prepare({ ...x, id: "b", at: "23:45", minutes: 5 }, a, now).sessions,
  );
  assert.ok(prepare({ ...x, id: "b", at: "23:55", minutes: 20 }, [], now).err);
  assert.equal(
    readStore(JSON.stringify({ ...fresh(), sessions: a })).sessions.length,
    2,
  );
});
test("Pause gaps and capped countdown survive suspension and JSON", () => {
  const a = pause({ start: now, elapsed: 0, limit: 13000 }, now + 5600);
  const b = pause(
    { ...JSON.parse(JSON.stringify(a)), start: now + 86400000 },
    now + 86440000,
  );
  const rows = splitSession(x, JSON.parse(b.ranges));
  assert.deepEqual(
    rows.map((y) => y.ms),
    [5600, 7400],
  );
  assert.equal(sum(rows), 13000 / 60000);
  assert.equal(fmt(sum(rows)), "13s");
});
test("Day boundaries include DST shifts", () => {
  const zone = process.env.TZ;
  try {
    process.env.TZ = "America/New_York";
    assert.equal(dayLimit("2025-03-09") / 3600000, 23);
    assert.equal(dayLimit("2025-11-02") / 3600000, 25);
  } finally {
    if (zone) process.env.TZ = zone;
    else delete process.env.TZ;
  }
});
test("Recovery respects deadlines, breaks, work already placed, holidays and capacity", () => {
  const d = fresh();
  d.prefs = { daily: 45, holidays: today, begin: "09:00", finish: "12:00" };
  const backlog = {
    id: "a",
    date: shift(today, -2),
    time: "09:00",
    duration: 120,
    name: "Study",
  };
  const fixed = {
    ...backlog,
    id: "fixed",
    date: shift(today, 1),
    duration: 15,
  };
  d.plans = [backlog, fixed];
  const r = allocate(d, [backlog], today, 4);
  assert.equal(workload(r.blocks) + r.remaining, 120);
  assert.equal(r.remaining, 0);
  assert.equal(new Set(r.blocks.map((y) => y.date)).size, 3);
  for (const b of r.blocks)
    assert.equal(blockError([...r.blocks, fixed], b), undefined);
  assert.equal(
    allocate(d, [{ ...backlog, deadline: today }], today, 3).remaining,
    120,
  );
  assert.equal(allocate(d, [backlog], today, 4, true).remaining, 30);
  assert.equal(overdue(backlog, today), true);
});
test("Revision deduplication and personalized suggestions", () => {
  let d = fresh();
  assert.equal(recommend(d, today, 15, "Normal").length, 0);
  d.revisions = schedule(d, x, shift(today, -5));
  assert.equal(schedule(d, x, today).length, 1);
  assert.equal(recommend(d, today, 15, "Normal")[0].why[0], "Overdue revision");
  let r = d.revisions[0];
  assert.ok(
    nextReview({}, r, "Difficult", today).date <
      nextReview({}, r, "Easy", today).date,
  );
});
test("Marks validation, normalized trends and no attempts", () => {
  const a = {
    subject: "Maths",
    date: today,
    total: 10,
    correct: 8,
    wrong: 1,
    blank: 1,
    max: 10,
    marks: 8,
    taken: 9,
    penalty: 0,
  };
  assert.equal(testError(a), undefined);
  for (let b of [
    { correct: -1 },
    { blank: 3 },
    { marks: 11 },
    { marks: -1 },
    { taken: 0 },
  ])
    assert.ok(testError({ ...a, ...b }));
  assert.deepEqual(scores(a), {
    pct: 80,
    accuracy: 88.89,
    attempt: 90,
    seconds: 60,
  });
  assert.equal(scores({ ...a, correct: 0, wrong: 0 }).accuracy, null);
  assert.equal(
    trends({ tests: [a, { ...a, max: 100, marks: 75 }] })[0].delta,
    -5,
  );
});
test("Workload with no available days, recent pace, completed and expired", () => {
  const g = {
    id: "g",
    start: shift(today, -7),
    end: shift(today, 2),
    hours: 10,
  };
  const db = fresh();
  assert.equal(forecast(db, g, today).required, 200);
  db.sessions = [
    { ...x, goal: "g", minutes: 210 },
    { ...x, id: "b", date: today, goal: "g", minutes: 210 },
  ];
  let f = forecast(db, g, today);
  assert.equal(f.recent, 60);
  assert.equal(f.remaining, 180);
  assert.ok(f.finish);
  assert.equal(forecast(db, { ...g, done: true }, today).remaining, 0);
  assert.equal(forecast(db, { ...g, end: x.date }, today).available, 0);
  assert.equal(
    forecast({ ...db, prefs: { weekdays: "0" } }, g, today).available,
    0,
  );
});
