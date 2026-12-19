import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, click, fill, errors, check, txt } = await setup(390, 844);
p.setDefaultTimeout(6000);
const dialog = p.locator("dialog[open]").last();
const dc = (n) =>
  dialog.getByRole("button", { name: n, exact: true }).first().click();
const write = async (fields) => {
  for (let [k, v] of Object.entries(fields))
    await dialog.locator("[name=" + k + "]").fill(String(v));
};
const db = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("lastbench.v1")));
let messages = [];
p.on("dialog", async (d) => {
  messages.push(d.message());
  await d.accept();
});
try {
  await click("Create your first study plan");
  await write({
    name: "स्नेहा",
    subjects: "Physics, Maths",
    daily: 90,
    difficult: "Physics",
    exam: "JEE",
  });
  await dc("Create your first study plan");
  await dc("Preview");
  await dc("Apply plan");
  let d = await db();
  assert.equal(d.plans.length, 2);
  assert.equal(d.target, 10.5);
  await check("स्नेहा!");
  await click("Plan study");
  await write({
    name: "Vectors",
    date: d.plans[0].date,
    time: d.plans[0].time,
  });
  await dc("Save plan");
  await check("This time overlaps another task.");
  await write({ date: "2026-03-10", subject: "Physics", time: "10:00" });
  await dc("Save plan");
  await click("Recovery mode");
  await dc("Preview");
  await dc("Apply plan");
  assert.ok((await db()).plans.every((x) => x.date >= "2026-03-13"));
  await click("Undo");
  assert.ok((await db()).plans.some((x) => x.date === "2026-03-10"));
  console.log("PASS profile, automatic planning, conflict, recovery and undo");
  await click("Start studying");
  await dc("Start focus");
  await p.clock.setFixedTime(new Date("2026-03-13T10:57:13Z"));
  await p.reload();
  await click("Focus");
  assert.equal(
    await p.getByRole("button", { name: "Pause", exact: true }).count(),
    1,
  );
  await click("Pause");
  await p.reload();
  await click("Resume");
  await click("Stop & save");
  await check("13s");
  await write({ accomplished: "examples" });
  await dialog.locator("[name=outcome]").selectOption("Partially completed");
  await write({ left: 12 });
  await dialog.locator("[name=needReview]").check();
  await dc("3");
  await dc("Save session");
  d = await db();
  assert.equal(d.sessions.length, 1);
  assert.equal(d.sessions[0].ms, 13000);
  assert.equal(d.timer, null);
  assert.equal(d.revisions.length, 1);
  assert.equal(d.plans.find((x) => x.name === "Vectors").partial, true);
  assert.equal(d.plans.find((x) => x.name === "Vectors").left, 12);
  await click("Revision");
  await click("Mark revised");
  await dialog.locator("select").selectOption("Forgot");
  await dc("Save");
  assert.equal((await db()).revisions[0].date, "2026-03-14");
  await click("Snooze one day");
  assert.equal((await db()).revisions[0].date, "2026-03-15");
  await click("Schedule revision");
  await write({ subject: "Physics" });
  await dc("Save");
  await check("Already scheduled.");
  await dc("Close");
  console.log(
    "PASS 13 seconds, single timer, partial task, recall, snooze, duplicate check",
  );
  await click("Syllabus");
  await click("Add activity");
  await write({ subject: "Maths", chapter: "Algebra", topic: "Functions" });
  await dialog.locator("[name=stage]").selectOption("Completed");
  await dc("Save");
  await check("100%");
  await click("Record test");
  await write({
    name: "Unit test",
    max: 100,
    marks: 78,
    total: 50,
    correct: 41,
    wrong: 4,
    blank: 4,
    penalty: 1,
    taken: 90,
  });
  await dc("Save");
  await check("Question counts");
  await write({ blank: 5 });
  await dc("Save");
  await click("Tests");
  await check("78%");
  await click("Add mistake");
  await write({
    question: "Q2",
    mistake: "Sign",
    fix: "Check sign",
    topic: "Functions",
    revise: "2026-03-16",
  });
  await dc("Save");
  await click("Mistake notebook");
  await check("Q2");
  await click("Mark resolved");
  await click("Reopen");
  await p.reload();
  d = await db();
  assert.equal(d.tests.length, 1);
  assert.equal(d.mistakes[0].resolved, false);
  assert.equal(d.revisions.length, 2);
  console.log(
    "PASS syllabus progress, invalid and valid test, linked mistake, resolution and reopen",
  );
  await click("Log study");
  await write({ date: "2026-03-07", subject: "हिंदी", minutes: 1440 });
  await dc("3");
  await dc("Save session");
  await click("Log study");
  await write({ date: "2026-03-07", subject: "Biology", minutes: 60 });
  await dc("2");
  await dc("Save session");
  await check("Total study exceeds");
  await write({ date: "2026-03-06", at: "23:55", minutes: 10 });
  await dc("Save session");
  await check("Total study exceeds");
  await write({ date: "2026-03-04" });
  await dc("Save session");
  d = await db();
  assert.equal(d.sessions.length, 4);
  await click("History");
  await click("Delete");
  assert.equal((await db()).sessions.length, 3);
  await click("Undo");
  assert.equal((await db()).sessions.length, 4);
  await click("Settings");
  for (const n of ["CSV", "Calendar · ICS"]) {
    const [dl] = await Promise.all([p.waitForEvent("download"), click(n)]);
    assert.equal(await dl.failure(), null);
  }
  await p.keyboard.press("Escape");
  assert.deepEqual(errors, []);
  assert.deepEqual(messages, ["Delete this record?"]);
  console.log("PASS daily cap, midnight, delete undo, CSV and ICS");
} catch (err) {
  console.log((await txt()).slice(-1100), messages);
  throw err;
} finally {
  await browser.close();
}
