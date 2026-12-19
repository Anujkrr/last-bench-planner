import { date, shift, days, valid } from "./model.js";

export const colors = ["#76e6ab", "#d4a1fc", "#ffc258", "#70c5ff", "#ff99a1"];
export const starterHabits = () =>
  ["Reading", "Revision", "Mock tests"].map((name, i) => ({
    name,
    id: "routine-" + i,
    color: i,
    period: i === 2 ? "week" : "day",
    goal: i === 2 ? 3 : 1,
    dates: [],
  }));

export function checkHabits(list, today) {
  const ids = new Set();
  if (!Array.isArray(list)) throw Error();
  for (const h of list) {
    if (
      !h ||
      typeof h.id !== "string" ||
      !h.id ||
      ids.has(h.id) ||
      typeof h.name !== "string" ||
      !h.name.trim() ||
      h.name.length > 48 ||
      !["day", "week"].includes(h.period) ||
      !Number.isInteger(h.goal) ||
      h.goal < 1 ||
      h.goal > (h.period === "day" ? 1 : 7) ||
      !Number.isInteger(h.color) ||
      !colors[h.color] ||
      !Array.isArray(h.dates) ||
      new Set(h.dates).size !== h.dates.length ||
      h.dates.some((d) => !valid(d) || (today && d > today))
    )
      throw Error();
    ids.add(h.id);
  }
}
export const monday = (d) => shift(d, -((date(d).getDay() + 6) % 7));
export function toggleDay(h, d, today) {
  if (!valid(d) || d > today) return h;
  return {
    ...h,
    dates: h.dates.includes(d)
      ? h.dates.filter((v) => v !== d)
      : [...h.dates, d].sort(),
  };
}
export function streak(h, today) {
  const weekly = h.period === "week",
    start = weekly ? monday : (d) => d,
    step = weekly ? 7 : 1,
    now = start(today);
  const counts = new Map();
  for (const d of h.dates) {
    if (d > today) continue;
    const key = start(d);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  let last,
    run = 0,
    best = 0;
  for (const key of [...counts.keys()].sort()) {
    if (counts.get(key) < h.goal) continue;
    run = last && days(last, key) === step ? run + 1 : 1;
    best = Math.max(run, best);
    last = key;
  }
  return {
    count: counts.get(now) || 0,
    best,
    current: last && days(last, now) <= step ? run : 0,
  };
}
export function yearGrid(year) {
  const first = year + "-01-01",
    last = year + "-12-31",
    anchor = monday(first);
  return Array.from(
    { length: Math.ceil((days(anchor, last) + 1) / 7) * 7 },
    (_, i) => {
      const d = shift(anchor, i);
      return d < first || d > last ? null : d;
    },
  );
}
export function totals(db, habits) {
  const map = new Map(),
    add = (d, n) => map.set(d, (map.get(d) || 0) + n);
  if (habits) for (const h of db.habits) for (const d of h.dates) add(d, 1);
  else
    for (const s of db.sessions)
      add(s.date, s.ms == null ? s.minutes : s.ms / 60000);
  return map;
}
