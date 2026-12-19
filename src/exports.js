import { iso, key, readStore, pad } from "./model";
import { clock, length, mins } from "./learning";
export function downloadText(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = "last-bench-" + iso() + "." + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function csv(db) {
  const keys = [
    "date",
    "subject",
    "chapter",
    "topic",
    "type",
    "minutes",
    "confidence",
    "goal",
    "notes",
    "accomplished",
    "ms",
  ];
  const quote = (s) =>
    '"' +
    String(s ?? "")
      .replace(/^([\s]*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  downloadText(
    "csv",
    "\ufeff" +
      [
        keys,
        ...db.sessions.map((x) =>
          keys.map((k) =>
            k === "goal" ? db.goals.find((g) => g.id === x.goal)?.name : x[k],
          ),
        ),
      ]
        .map((a) => a.map(quote).join(","))
        .join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
export function calendarFile(db) {
  const stamp =
    new Date().toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
  const events = [];
  const esc = (s) =>
    String(s)
      .replace(/([\\;,])/g, "\\$1")
      .replace(/[\r\n]+/g, "\\n");
  function add(x, name, when, len) {
    events.push(
      "BEGIN:VEVENT",
      "UID:" + esc(x.id) + "@lastbench",
      "DTSTAMP:" + stamp,
      when,
      "DURATION:PT" + len + "M",
      "SUMMARY:" + esc(name),
      "END:VEVENT",
    );
  }
  for (const x of db.plans.filter((x) => !x.done && !x.skipped))
    add(
      x,
      x.name,
      "DTSTART:" +
        x.date.replaceAll("-", "") +
        "T" +
        x.time.replace(":", "") +
        "00",
      length(x),
    );
  for (const x of db.revisions)
    add(
      x,
      x.subject + " · Revision",
      "DTSTART:" +
        x.date.replaceAll("-", "") +
        "T" +
        (db.prefs.begin || "09:00").replace(":", "") +
        "00",
      15,
    );
  downloadText(
    "ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Last Bench//Plan//EN",
      ...events,
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    "text/calendar",
  );
}
