import test from "node:test";
import assert from "node:assert/strict";
import { fresh, readStore, stats, shift, filter } from "../src/model.js";
import {
  overdue,
  blockError,
  allocate,
  remainingWork,
} from "../src/learning.js";
import { totals } from "../src/habits.js";
import { translate } from "../src/i18n.js";
const d = "2025-12-31";
const plan = { name: "Writing", time: "09:00", id: "p", date: d, duration: 30 };
const entry = {
  subject: "Maths",
  date: d,
  id: "s",
  minutes: 60,
  confidence: 4,
  created: 1,
};
const restore = (patch) => readStore(JSON.stringify({ ...fresh(), ...patch }));
test("Ignore a live task in missed work until the timer is cleared", () => {
  const tomorrow = shift(d, 1);
  assert.equal(overdue(plan, tomorrow, { planId: "p" }), false);
  assert.equal(overdue(plan, tomorrow, { planId: "other" }), true);
  assert.equal(overdue(plan, tomorrow), true);
  assert.equal(overdue({ ...plan, skipped: true }, tomorrow), false);
});
test("An imported legacy plan uses 30 minutes even on the last day of a year", () => {
  const p = { ...plan, duration: undefined };
  assert.equal(restore({ plans: [{ ...p, time: "23:30" }] }).plans.length, 1);
  assert.throws(() => restore({ plans: [{ ...p, time: "23:31" }] }));
  assert.throws(() => restore({ plans: [{ ...p, deadline: shift(d, -1) }] }));
});
test("Incomplete windows and invalid timer metadata cannot overwrite a working workspace", () => {
  for (const prefs of [
    { finish: "20:00" },
    { begin: "07:00" },
    { begin: "20:00", finish: "17:00" },
  ])
    assert.throws(() => restore({ prefs }));
  const timer = {
    id: "t",
    start: 0,
    elapsed: 5000,
    limit: 60000,
    subject: "Physics",
    topic: "",
    goal: "",
    mode: "Countdown",
  };
  assert.equal(restore({ timer }).timer.elapsed, 5000);
  for (const invalid of [
    { limit: 0, elapsed: 0 },
    { notes: {} },
    { objective: [] },
    { mode: "Stopwatch" },
    { start: Date.now() + 60000 },
  ])
    assert.throws(() => restore({ timer: { ...timer, ...invalid } }));
});
test("Subsecond timer progress cannot announce completion while time remains", () => {
  const ms = 3599999;
  const s = stats(
    {
      ...fresh(),
      sessions: [{ ...entry, ms, minutes: ms / 60000 }],
      target: 1,
    },
    d,
  );
  assert.ok(s.pct < 100 && s.left > 0);
  assert.equal(stats({ ...fresh(), sessions: [entry], target: 1 }, d).pct, 100);
});
test("Exact overlaps fail, touching blocks work, skipped blocks free their slots", () => {
  assert.ok(blockError([plan], { ...plan, id: "b", time: "09:29" }));
  assert.equal(
    blockError([plan], { ...plan, id: "b", time: "09:30" }),
    undefined,
  );
  assert.equal(
    blockError([{ ...plan, skipped: true }], { ...plan, id: "b" }),
    undefined,
  );
  assert.equal(remainingWork([{ ...plan, partial: true, left: 11 }]), 11);
});
test("Logged work constrains capacity across calendar years", () => {
  const db = { ...fresh(), prefs: { daily: 90 }, sessions: [entry] };
  const a = allocate(db, [{ ...plan, duration: 90 }], d, 2);
  assert.equal(
    a.blocks.filter((x) => x.date === d).reduce((s, x) => s + x.duration, 0),
    30,
  );
  assert.equal(a.remaining, 0);
  assert.equal(a.blocks.at(-1).date, "2026-01-01");
});
test("Combined filters include both ends and normalize Hindi and English subjects", () => {
  const rows = [
    entry,
    {
      ...entry,
      id: "b",
      date: shift(d, -1),
      subject: " भौतिकी ",
      chapter: "प्रकाश",
    },
  ];
  assert.equal(
    filter(rows, { q: "प्र", subject: "भौतिकी", start: shift(d, -1), end: d })
      .length,
    1,
  );
  assert.equal(
    filter(rows, { q: "mAt", subject: " maths ", start: d, end: d }).length,
    1,
  );
});
test("Custom names are safe in both translations and persist with year-end check-ins", () => {
  for (const lang of ["hi", "mix"])
    for (const name of ["constructor", "toString", "__proto__"])
      assert.equal(translate(lang)(name), name);
  const h = { ...fresh().habits[0], name: "constructor", dates: [d] };
  const db = restore({ habits: [h], sessions: [entry] });
  assert.equal(totals(db, true).get(d), 1);
  assert.equal(totals(db, false).get(d), 60);
});
