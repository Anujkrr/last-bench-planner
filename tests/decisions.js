import { setup } from "./browser.js";
import assert from "node:assert/strict";
import { fresh, key, readStore } from "../src/model.js";
const { browser, p, click, errors, check } = await setup(820, 890);
p.setDefaultTimeout(8000);
const item = (name, end, other = {}) => ({
  name,
  id: name,
  end,
  start: "2026-03-01",
  hours: 2,
  color: "#336655",
  glyph: "Flag",
  milestones: "",
  ...other,
});
const d = {
  ...fresh(),
  target: 10,
  goals: [
    item("Old", "2026-03-12"),
    item("Physics", "2026-03-15"),
    item("Pause", "2026-03-16", { paused: true }),
    item("Done", "2026-03-15", { done: true }),
  ],
  sessions: [
    {
      id: "s",
      created: 42,
      subject: "Science",
      date: "2026-03-10",
      confidence: 1,
      minutes: 180,
    },
  ],
  revisions: [{ subject: "Physics", date: "2026-03-10", stage: 0, id: "r" }],
};
const db = async () =>
  readStore(await p.evaluate((k) => localStorage.getItem(k), key));
const box = p.locator("dialog[open]").last();
const dc = (n) =>
  box.getByRole("button", { name: n, exact: true }).first().click();
try {
  await p.evaluate(
    ([key, d]) => localStorage.setItem(key, JSON.stringify(d)),
    [key, d],
  );
  await p.reload();
  await p.locator("nav").waitFor();
  await check("Lowest self-rated confidence across all sessions.");
  assert.ok((await p.locator(".advice").count()) <= 3);
  await click("Smart alerts");
  for (const text of [
    "Science for 3 days",
    "7h short",
    "Old",
    "Expired",
    "2026-03-15",
    "Overdue",
    "Completed",
  ])
    await check(text);
  assert.doesNotMatch(await box.innerText(), /Infinity|NaN|Pause/);
  await box
    .locator(".advice button")
    .filter({ hasText: "Physics · 2026" })
    .click();
  await dc("Edit");
  await box.locator("input[name=end]").fill("2026-03-14");
  await dc("Save goal");
  await click("Smart alerts");
  await check("Physics · 2026-03-14");
  await dc("Close");
  await click("Log study");
  await box.locator("[name=subject]").fill("Science");
  await box.locator("[name=minutes]").fill("45");
  await dc("2");
  await dc("Save session");
  await click("Smart alerts");
  assert.doesNotMatch(await box.innerText(), /Science for/);
  await check("6h 15m short");
  await dc("Close");
  await click("History");
  p.once("dialog", (d) => d.accept());
  await click("Delete");
  await click("Smart alerts");
  await check("Science for 3 days");
  await check("7h short");
  await dc("Close");
  console.log(
    "PASS two live alerts, dismissible priorities, confidence caution, due, paused, completed, expired and changed goals",
  );
  await click("Study mode");
  await dc("Countdown");
  await dc("Start focus");
  await box.locator("[name=duration]").fill("12");
  await dc("Start focus");
  await dc("Pause");
  p.once("dialog", (d) => d.accept());
  await dc("Discard");
  await dc("Reset");
  await check("25:00");
  await dc("Close");
  await click("Alarms");
  await p.locator("input[name=name]").fill("Morning");
  await p.locator("input[name=at]").fill("2026-03-14T09:00");
  await p.locator("select[name=repeat]").selectOption("Daily");
  await click("Set alarm");
  await click("Disable");
  assert.equal((await db()).alarms[0].disabled, true);
  await click("Enable");
  await click("Edit");
  await p.locator("input[name=at]").fill("2026-03-13T16:28");
  await click("Set alarm");
  await p.clock.setFixedTime(new Date("2026-03-13T10:58:04Z"));
  await click("Dismiss");
  assert.equal(
    (await db()).alarms[0].at,
    Date.parse("2026-03-14T16:28:00+05:30"),
  );
  console.log(
    "PASS distraction-free timer, reset and daily alarm edit, disable, enable and repeat",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
