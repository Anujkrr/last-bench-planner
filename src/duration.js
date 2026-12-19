import { iso, shift, valid, uid, errors } from "./model.js";
export const midnight = (d) => +new Date(d + "T00:00");
export const amount = (x) => x.ms ?? x.minutes * 60000;
export const dayLimit = (d, now = Date.now()) =>
  Math.max(0, Math.min(now, midnight(shift(d, 1))) - midnight(d));
export const conflict = "This overlaps another session. Check the start time.";
export const excess = "Total study exceeds the time available on this date.";
export const future = "The session ends in the future.";
export const ranges = (x) => (x.ranges ? JSON.parse(x.ranges) : []);
export function validRanges(x) {
  try {
    const a = ranges(x);
    return (
      Array.isArray(a) &&
      a.every(
        (r, i) =>
          Array.isArray(r) &&
          r.length === 2 &&
          r.every(
            (n) => Number.isSafeInteger(n) && Number.isFinite(+new Date(n)),
          ) &&
          r[1] > r[0] &&
          (!i || a[i - 1][1] <= r[0]),
      ) &&
      a.reduce((s, [l, h]) => s + h - l, 0) === amount(x)
    );
  } catch {
    return false;
  }
}
export function pause(a, now = Date.now()) {
  const add = a.start
    ? Math.max(
        0,
        Math.min(now - a.start, a.limit ? a.limit - a.elapsed : Infinity),
      )
    : 0;
  const parts = a.ranges
    ? ranges(a)
    : a.elapsed
      ? [[(a.start || now) - a.elapsed, a.start || now]]
      : [];
  if (add) parts.push([a.start, a.start + add]);
  return {
    ...a,
    start: 0,
    elapsed: a.elapsed + add,
    ranges: JSON.stringify(parts),
  };
}
export function splitSession(x, parts) {
  const byDay = new Map();
  for (let [l, h] of parts) {
    while (l < h) {
      const d = iso(new Date(l)),
        end = Math.min(h, midnight(shift(d, 1)));
      if (!(end > l) || byDay.size > 366) throw Error(excess);
      if (!byDay.has(d)) byDay.set(d, []);
      byDay.get(d).push([l, end]);
      l = end;
    }
  }
  return [...byDay].map(([date, list], i) => {
    const ms = list.reduce((s, [l, h]) => s + h - l, 0);
    return {
      ...x,
      id: i ? uid() : x.id,
      date,
      ms,
      minutes: ms / 60000,
      ranges: JSON.stringify(list),
      at: "",
    };
  });
}
// Check only dates touched by a write. Other legacy conflicts must remain editable.
export function problems(rows, now = Date.now()) {
  let sums = new Map(),
    spans = [],
    issues = new Map();
  for (const x of rows) {
    let k = x.date;
    if (!valid(k) || k > iso(new Date(now))) issues.set(k, future);
    sums.set(k, (sums.get(k) || 0) + amount(x));
    if (x.ranges) {
      if (!validRanges(x)) {
        issues.set(k, excess);
        continue;
      }
      for (let [l, h] of ranges(x)) {
        if (h > now) issues.set(k, future);
        else if (iso(new Date(l)) !== k || iso(new Date(h - 1)) !== k)
          issues.set(k, "Check the local date and time zone.");
        spans.push([l, h, k]);
      }
    }
  }
  for (let [k, n] of sums)
    if (n > dayLimit(k, now) && !issues.has(k)) issues.set(k, excess);
  let last = -Infinity;
  for (let [l, h, k] of spans.sort((a, b) => a[0] - b[0])) {
    if (l < last) issues.set(k, conflict);
    last = Math.max(last, h);
  }
  return issues;
}
export function prepare(x, existing, now = Date.now()) {
  const err = errors(x, iso(new Date(now)));
  if (Object.keys(err).length) return { err };
  let rows = [x];
  if (x.at || x.ranges) {
    const start = +new Date(x.date + "T" + x.at);
    if (
      !x.ranges &&
      (!Number.isFinite(start) ||
        new Date(start).toTimeString().slice(0, 5) !== x.at)
    )
      return { err: { minutes: "Check the local date and time zone." } };
    try {
      rows = splitSession(
        x,
        x.ranges ? ranges(x) : [[start, start + amount(x)]],
      );
    } catch {
      return { err: { minutes: excess } };
    }
  }
  if (!rows.length) return { err: { minutes: "No study time recorded." } };
  const rest = existing.filter((y) => y.id !== x.id);
  const issues = problems([...rest, ...rows], now);
  const issue = rows.map((y) => issues.get(y.date)).find(Boolean);
  return issue ? { err: { minutes: issue } } : { sessions: [...rows, ...rest] };
}
