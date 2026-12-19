import assert from "node:assert/strict";
import { setup } from "./browser.js";
const { p, browser, click, fill, errors } = await setup(375, 812);
try {
  await click("Alarms");
  await click("Plan study");
  await p.locator('dialog [name="name"]').fill("Revise physics");
  await p.locator('dialog [name="remind"]').check();
  await click("Save plan");
  const reminder = p.locator(".toast.reminder");
  const waitFor = (name) => reminder.getByText(name, { exact: true }).waitFor();
  await waitFor("Revise physics");
  await click("Dismiss");
  await click("Edit");
  await p.locator('dialog [name="time"]').fill("10:00");
  await click("Save plan");
  await waitFor("Revise physics");
  await fill("name", "Library");
  await fill("at", "2026-03-13T16:28");
  await click("Set alarm");
  await p.clock.setFixedTime(new Date("2026-03-13T10:58:02Z"));
  await waitFor("Library");
  await click("Snooze 5m");
  await waitFor("Revise physics");
  await click("Mark complete");
  await reminder.waitFor({ state: "hidden" });
  await p.clock.setFixedTime(new Date("2026-03-13T11:03:10Z"));
  await waitFor("Library");
  await click("Dismiss");
  await reminder.waitFor({ state: "hidden" });
  await p.reload();
  await click("Alarms");
  assert.equal(await reminder.count(), 0);
  assert.equal(await p.getByText("Library", { exact: true }).count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS reminder rescheduling, alarm priority, snooze, completion and dismissal",
  );
} finally {
  await browser.close();
}
