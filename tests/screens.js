import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, click, errors } = await setup();
p.setDefaultTimeout(6000);
try {
  await click("Explore demo");
  await p.emulateMedia({ reducedMotion: "reduce" });
  const problems = [];
  for (const route of [
    "Today",
    "Planner",
    "Timetable",
    "Day dial",
    "Alarms",
    "Syllabus",
    "Journey",
    "Mistake notebook",
    "Goals",
    "Focus",
    "Study room",
    "Revision",
    "Progress",
    "Habit tracker",
    "History",
    "Tests",
    "Weekly review",
  ]) {
    await click(route);
    for (let width of [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920]) {
      await p.setViewportSize({ width, height: width === 320 ? 568 : 900 });
      const bad = await p.evaluate(() => {
        const nodes = [
          document.documentElement,
          ...document.querySelectorAll(
            "main,header,.panel,.studyRow,.actions,.tabs,.bars,article,dialog,.filters,.numbers,.lab,.head",
          ),
        ];
        return nodes
          .filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 3)
          .map((n) => n.className + " " + n.innerText.slice(0, 18));
      });
      if (bad.length) problems.push([route, width, bad]);
    }
  }
  console.log("130 route and width combinations", JSON.stringify(problems));
  assert.deepEqual(problems, []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
