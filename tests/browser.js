import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
export async function setup(width = 1366, height = 820) {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({
          executablePath: process.env.CHROME || "/usr/bin/chromium",
        });
  const context = await browser.newContext({
    viewport: { width, height },
    timezoneId: "Asia/Kolkata",
  });
  const p = await context.newPage();
  const errors = [];
  p.on("pageerror", (err) => {
    errors.push(err.message);
    console.log(err);
  });
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  const base = process.env.LIVE || "http://terminal.local:4173/";
  if (!process.env.LIVE)
    await p.route(base + "**", (r) => {
      const path = new URL(r.request().url()).pathname.slice(1) || "index.html";
      return r.fulfill({ path: resolve("dist", path) });
    });
  await p.clock.setFixedTime(new Date("2026-03-13T10:57:00Z"));
  p.setDefaultTimeout(7000);
  await p.goto(base);
  await p.locator("nav").waitFor();
  const btn = (name) =>
      p
        .getByRole("button", {
          name: { Home: "Today", Calendar: "Planner", होम: "आज" }[name] || name,
          exact: true,
        })
        .first(),
    click = async (name) => {
      const parent = {
        History: "Progress",
        इतिहास: "प्रगति",
        Alarms: "Planner",
        Workspace: "Settings",
        Stopwatch: "Focus",
        Dashboard: "Progress",
        Timetable: "Planner",
        "Day dial": "Planner",
        "Study room": "Focus",
        "Habit tracker": "Progress",
        Journey: "Syllabus",
        Tests: "Progress",
        "Mistake notebook": "Syllabus",
      }[name];
      if (parent && !(await btn(name).count())) await btn(parent).click();
      await btn(name).click();
    },
    field = (n) => p.locator('[name="' + n + '"]'),
    fill = (n, v) => field(n).fill(String(v)),
    txt = () => p.locator("body").innerText(),
    check = async (s) => assert.ok((await txt()).includes(s), s);
  return { p, browser, btn, click, field, fill, txt, check, errors };
}
