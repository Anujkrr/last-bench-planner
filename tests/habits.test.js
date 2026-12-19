import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, readStore, date } from "../src/model.js";
import { sample } from "../src/demo.js";
import {
  checkHabits,
  streak,
  totals,
  toggleDay,
  yearGrid,
} from "../src/habits.js";
const day = fresh().habits[0],
  week = fresh().habits[2],
  today = "2025-01-06";
test("Existing v1 and v2 backups gain empty trackers without losing study data", () => {
  for (const version of [1, 2]) {
    const d = { ...fresh(), version, sessions: sample(today).sessions };
    delete d.habits;
    const restored = readStore(JSON.stringify(d));
    assert.deepEqual(restored.sessions, d.sessions);
    assert.deepEqual(restored.habits, fresh().habits);
  }
  assert.deepEqual(
    readStore(JSON.stringify({ ...fresh(), habits: [] })).habits,
    [],
  );
});
test("Check-ins undo cleanly, never touch other days or accept future dates", () => {
  const h = toggleDay(day, today, today);
  assert.deepEqual(h.dates, [today]);
  assert.deepEqual(toggleDay(h, today, today), day);
  assert.deepEqual(toggleDay(h, "2025-01-07", today), h);
  assert.deepEqual(day.dates, []);
});
test("Daily streak allows an open day and preserves a previous best", () => {
  const h = {
    ...day,
    dates: ["2025-01-02", "2024-12-31", "2025-01-01", "2025-01-05"],
  };
  assert.deepEqual(streak(h, today), { count: 0, current: 1, best: 3 });
  assert.deepEqual(streak(h, "2025-01-07"), { count: 0, current: 0, best: 3 });
});
test("A weekly streak counts completed Monday to Sunday periods across years", () => {
  const h = {
    ...week,
    dates: [
      "2024-12-23",
      "2024-12-24",
      "2024-12-29",
      "2024-12-30",
      "2025-01-01",
      "2025-01-05",
      today,
    ],
  };
  assert.deepEqual(streak(h, today), { current: 2, count: 1, best: 2 });
  assert.equal(streak(h, "2025-01-13").current, 0);
});
test("Reject duplicate, malformed and impossible check-ins and goals", () => {
  for (const dates of [[today, today], ["2024-02-30"], ["2025-01-07"], null])
    assert.throws(() => checkHabits([{ ...day, dates }], today));
  assert.throws(() => checkHabits([day, day], today));
  assert.throws(() => checkHabits([{ ...week, goal: 8 }], today));
});
test("Every date aligns with weekday columns including 54-column leap years", () => {
  for (const y of [2012, 2024, 2025, 2026]) {
    const grid = yearGrid(y);
    assert.equal(grid.filter(Boolean).length, y % 4 === 0 ? 366 : 365);
    assert.equal(grid.length % 7, 0);
    grid.forEach((d, i) => {
      if (d) assert.equal(date(d).getDay(), (i + 1) % 7);
    });
  }
});
test("Heatmap adds exact session time separately from manual habit marks", () => {
  const d = {
    sessions: [
      { date: today, minutes: 30 },
      { date: today, ms: 90000, minutes: 2 },
    ],
    habits: [
      { ...day, dates: [today] },
      { ...week, dates: [today] },
    ],
  };
  assert.equal(totals(d, false).get(today), 31.5);
  assert.equal(totals(d, true).get(today), 2);
});
test("Demo habit history roundtrips via backup", () => {
  const d = sample(today);
  assert.deepEqual(readStore(JSON.stringify(d)).habits, d.habits);
});
