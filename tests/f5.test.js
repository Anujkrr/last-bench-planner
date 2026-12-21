import test from "node:test";
import assert from "node:assert/strict";
import { stats, fresh } from "../src/model.js";

test("LB-08: lowest individual ratings tie even when averages differ", () => {
  const db = fresh();
  const calculate = () => stats(db, "2026-03-13");
  const tied = () =>
    calculate()
      .weak.map((x) => [x.name, x.lowest])
      .sort();
  assert.deepEqual(tied(), []);
  db.target = 10;
  db.sessions = [
    { subject: "Science", date: "2026-03-10", minutes: 60, confidence: 2 },
    { subject: "Maths", date: "2026-03-13", minutes: 120, confidence: 2 },
    { subject: "Science", date: "2026-03-12", minutes: 30, confidence: 5 },
  ];
  const expected = [
    ["Maths", 2],
    ["Science", 2],
  ];
  assert.deepEqual(tied(), expected);
  const s = calculate();
  assert.deepEqual([s.total, s.left, s.pct], [210, 390, 35]);
  const sci = s.subjects.find((x) => x.name === "Science");
  assert.deepEqual([sci.minutes, sci.confidence, sci.latest], [90, 3.5, 5]);
  db.sessions[0].date = "2026-03-06";
  assert.equal(calculate().total, 150);
  assert.deepEqual(tied(), expected);
  db.sessions[0].confidence = 4;
  assert.deepEqual(tied(), [["Maths", 2]]);
  db.sessions.splice(1, 1);
  assert.deepEqual(tied(), [["Science", 4]]);
});

test("Decimal weekly goals distinguish completion from one millisecond short", () => {
  const date = "2026-03-12";
  const session = { subject: "Maths", date, minutes: 498, confidence: 4 };
  const db = { ...fresh(), target: 8.3, sessions: [session] };
  const calculate = () => stats(db, "2026-03-13");
  const exact = calculate();
  assert.deepEqual([exact.total, exact.left, exact.pct], [498, 0, 100]);

  const ms = 498 * 60000 - 1;
  db.sessions = [{ ...session, ms, minutes: ms / 60000 }];
  const short = calculate();
  assert.equal(short.left, 1 / 60000);
  assert.equal(short.pct, 99.99);
});
