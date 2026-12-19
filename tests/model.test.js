import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  filter,
  stats,
  readStore,
  shift,
  valid,
  errors,
  goalMinutes,
} from "../src/model.js";
const today = "2026-03-02",
  x = {
    date: today,
    subject: "Science",
    chapter: "Light",
    topic: "Mirror",
    id: "a",
    created: 1,
    minutes: 45,
    confidence: 2,
    goal: "g",
  };
const db = {
  ...fresh(),
  target: 10,
  sessions: [
    { ...x, id: "b", date: shift(today, -3), minutes: 60 },
    {
      ...x,
      id: "c",
      date: shift(today, -6),
      minutes: 120,
      subject: "Maths",
      confidence: 4,
    },
    {
      ...x,
      id: "d",
      date: shift(today, -7),
      minutes: 150,
      subject: "Maths",
      confidence: 4,
    },
  ],
};
test("valid and invalid fields", () => {
  assert.deepEqual(errors(x, today), {});
  for (const [k, v] of Object.entries({
    subject: ["  ", ""],
    minutes: [NaN, Infinity, 0, -1, 1441, 1.5],
    date: ["2026-02-29", "", shift(today, 1)],
    confidence: [-1, 0, 6, 1.5],
  }))
    for (const n of v) assert.ok(errors({ ...x, [k]: n }, today)[k]);
  assert.ok(valid("2024-02-29"));
});
test("weekly, alerts, confidence and goal recalculate", () => {
  const check = (d, w) => {
    let s = stats(d, today);
    assert.deepEqual(
      [
        s.total,
        s.left,
        s.pct,
        s.alerts.find((a) => a.key === "science")?.gap,
        s.weak[0].name,
        s.subjects.find((a) => a.name === "Science").minutes,
        goalMinutes(d, { id: "g", start: shift(today, -6), end: today }),
      ],
      w,
    );
  };
  let orig = [180, 420, 30, 3, "Science", 60, 180];
  check(db, orig);
  let d = structuredClone(db);
  d.sessions.push(x);
  check(d, [225, 375, 37.5, undefined, "Science", 105, 225]);
  d.sessions[3] = { ...x, minutes: 420, confidence: 5 };
  check(d, [600, 0, 100, undefined, "Science", 480, 600]);
  d.sessions.pop();
  check(d, orig);
});
test("ordered, filtered and persisted", () => {
  let a = filter(readStore(JSON.stringify(db)).sessions);
  assert.equal(a[0].id, "b");
  assert.equal(
    filter(a, { q: "mirror", start: shift(today, -6), end: shift(today, -3) })
      .length,
    2,
  );
  assert.equal(filter(a, { subject: "science", q: "lig" }).length, 1);
  assert.throws(() => readStore("{}"));
});
