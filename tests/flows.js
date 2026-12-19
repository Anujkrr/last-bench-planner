import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, click, btn, field, fill, txt, check, errors } = await setup(
  1280,
  800,
);
const dialog = p.locator("dialog"),
  dc = (n) =>
    dialog.getByRole("button", { name: n, exact: true }).first().click();
const shot = async (name) =>
  process.env.EVIDENCE &&
  p.screenshot({ path: process.env.EVIDENCE + "/" + name + ".png" });
try {
  await p.keyboard.press("Control+k");
  await dc("New goal");
  await fill("name", "Exam");
  await fill("hours", 5);
  await fill("end", "2026-03-18");
  await fill("milestones", "Algebra");
  await dc("Save goal");
  await click("Dashboard");
  assert.equal(await p.locator(".thread").count(), 6);
  await p.locator(".gline").first().click();
  await dc("Edit");
  await fill("end", "2026-03-16");
  await dc("Save goal");
  assert.equal(await p.locator(".thread").count(), 4);
  await click("Calendar");
  await click("Previous");
  await check("February 2026");
  await click("Next");
  await check("March 2026");
  await p.locator("input[type=date]").fill("2024-02-20");
  await p.locator('button[aria-label^="2024-02-29"]').click();
  await dc("Plan study");
  await fill("name", "Reading");
  await dc("Save plan");
  await click("Week");
  assert.equal(await p.locator(".cell").count(), 7);
  await click("Year");
  assert.equal(await p.locator(".months button").count(), 12);
  await click("Day");
  await check("Reading");
  console.log("PASS goal deadline, calendar incl leap day, plan, keyboard");
  await click("Home");
  await click("Stopwatch");
  await click("Start focus");
  await fill("subject", "Science");
  await field("goal").selectOption({ label: "Exam" });
  await dc("Start focus");
  await p.clock.setFixedTime(new Date("2026-03-13T11:03:00Z"));
  await p.reload();
  await btn("Pause").waitFor();
  await check("06:00");
  await click("Pause");
  await p.clock.setFixedTime(new Date("2026-03-13T11:05:00Z"));
  await click("Resume");
  await p.clock.setFixedTime(new Date("2026-03-13T11:06:00Z"));
  await click("Stop & save");
  await check("Recorded time · 7m");
  await dc("4");
  await dc("Save session");
  await click("Dashboard");
  await check("2.33%");
  await check("7m");
  await p.reload();
  await btn("Start focus").waitFor();
  console.log("PASS timer recovery, pause, resume and linked progress");
  await click("Explore demo");
  await check("80%");
  await click("Smart alerts");
  await check("Science for 4 days");
  await dc("Close");
  await click("Exit demo");
  await check("7m");
  await click("Theme");
  await p.reload();
  await btn("Home").waitFor();
  assert.ok(
    await p.locator("html").evaluate((x) => x.classList.contains("dark")),
  );
  await p.locator("header select").selectOption("hi");
  await p.reload();
  await btn("होम").waitFor();
  await click("पढ़ाई जोड़ें");
  await dc("सत्र सहेजें");
  await check("विषय लिखें।");
  await fill("subject", "गणित");
  await fill("minutes", 30);
  await dc("3");
  await dc("सत्र सहेजें");
  await check("गणित");
  await p.setViewportSize({ width: 375, height: 812 });
  await shot("hindi");
  await click("इतिहास");
  await check("Science");
  await check("गणित");
  await p.locator("header select").selectOption("mix");
  await check("Padhai ki history");
  await p.locator("header select").selectOption("en");
  await click("Theme");
  await click("Home");
  console.log("PASS demo isolation, alerts, Hindi, Hinglish, theme");
  await click("Explore demo");
  for (const width of [320, 375, 390, 768, 1024, 1280, 1366, 1671]) {
    await p.setViewportSize({ width, height: 820 });
    for (const section of [
      "Calendar",
      "Goals",
      "History",
      "Alarms",
      "Workspace",
      "Home",
      "Settings",
    ]) {
      await click(section);
      let overflow = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        innerWidth,
      ]);
      assert.equal(
        overflow[0],
        overflow[1],
        section + " " + width + " " + overflow[0],
      );
      if (section === "Settings") await p.keyboard.press("Escape");
    }
    if (width === 320) {
      await click("Toggle navigation");
      await shot("rail");
      await click("Toggle navigation");
      await click("Log study");
      await shot("form");
      await dc("Close");
    }
    console.log("PASS widths", width);
  }
  assert.deepEqual(errors, []);
  console.log("PASS all");
} catch (e) {
  console.log((await txt()).slice(-700));
  throw e;
} finally {
  await browser.close();
}
