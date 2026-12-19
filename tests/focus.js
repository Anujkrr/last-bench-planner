import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, click, fill, check, errors } = await setup(375, 812);
try {
  await click("Start focus");
  await fill("duration", 1);
  await fill("subject", "Science");
  await p
    .locator("dialog")
    .getByRole("button", { name: "Start focus" })
    .click();
  await p.clock.setFixedTime(new Date("2026-03-13T10:58:01Z"));
  await p.reload();
  await click("Save session");
  await p
    .locator("dialog")
    .getByRole("button", { name: "5", exact: true })
    .click();
  await p.locator("input[name=takeBreak]").check();
  await p
    .locator("dialog")
    .getByRole("button", { name: "Save session" })
    .click();
  await click("Alarms");
  await check("Break finished");
  await click("Workspace");
  await p.locator(".symbols summary").click();
  await p.locator(".symbols select").first().selectOption("Target");
  await p.reload();
  await click("Calendar");
  await p.locator(".cell.current .lucide-target").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS Pomodoro expiration, manual save, break alarm, stored activity symbol",
  );
} finally {
  await browser.close();
}
