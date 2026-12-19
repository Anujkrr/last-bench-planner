import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, click, errors } = await setup(375, 812);
try {
  const screen = p.locator("dialog.time-view[open]");
  const press = (name) =>
    screen.getByRole("button", { name, exact: true }).click();
  const advance = (n) =>
    p.clock.setFixedTime(
      new Date(Date.parse("2026-03-13T10:57:00Z") + n * 1000),
    );
  const time = (value) =>
    p.waitForFunction(
      (value) =>
        document.querySelector(".board")?.getAttribute("aria-label") === value,
      value,
    );
  const rotate = async (width, height) => {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(110);
    const result = await screen.evaluate((el) => {
      const bounds = (selector) =>
        el.querySelector(selector).getBoundingClientRect();
      const face = bounds(".board");
      const controls = bounds(".display-buttons");
      const tools = bounds(".stage-tools");
      const progress = el.querySelector("progress")?.getBoundingClientRect();
      return [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
        tools.bottom <= face.top,
        face.bottom < controls.top,
        !progress ||
          (progress.top >= face.bottom && progress.bottom <= controls.top),
        [...el.querySelectorAll("button, .pair")].every((b) => {
          const r = b.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.bottom <= innerHeight &&
            r.top >= 0
          );
        }),
        innerWidth <= innerHeight ||
          new Set([...el.querySelectorAll(".pair")].map((b) => b.offsetTop))
            .size === 1,
      ];
    });
    assert.deepEqual(
      result,
      [0, 0, true, true, true, true, true],
      width + "x" + height + " " + JSON.stringify(result),
    );
  };
  const sizes = [
    [320, 480],
    [320, 568],
    [375, 812],
    [844, 390],
    [568, 320],
    [640, 270],
    [1366, 768],
  ];
  await click("Fullscreen clock");
  await time("04:27:00 PM");
  if (await p.evaluate(() => document.fullscreenEnabled))
    await p.waitForFunction(
      () => document.fullscreenElement === document.documentElement,
    );
  await press("24h");
  await time("16:27:00");
  await press("UTC");
  await time("10:57:00");
  await press("IST");
  await press("12h");
  for (const size of sizes) await rotate(...size);
  await press("Timer");
  await time("25:00");
  await rotate(320, 568);
  await press("Stopwatch");
  await time("00:00");
  await press("Countdown");
  await rotate(568, 320);
  await press("Start focus");
  const form = p.locator("dialog[open]").last();
  await form.locator("[name=duration]").fill("90");
  await form.locator("[name=subject]").fill("Physics");
  await form.getByRole("button", { name: "Start focus", exact: true }).click();
  await time("01:30:00");
  await advance(61);
  await time("01:28:59");
  for (const size of sizes) await rotate(...size);
  await press("Pause");
  await advance(91);
  await press("Clock");
  await time("04:28:31 PM");
  await press("Timer");
  await time("01:28:59");
  await press("Resume");
  await press("Close");
  await p.waitForFunction(
    () => !document.fullscreenElement && !document.querySelector(".time-view"),
  );
  await advance(111);
  await p.evaluate(() =>
    Object.defineProperty(document, "fullscreenEnabled", {
      configurable: true,
      value: false,
    }),
  );
  await p.locator(".focus .timer-open").click();
  await time("01:28:39");
  await rotate(568, 320);
  await press("Stop & save");
  await form.getByRole("button", { name: "5", exact: true }).click();
  await form.getByRole("button", { name: "Save session", exact: true }).click();
  await p.locator("dialog[open]").waitFor({ state: "hidden" });
  await click("Fullscreen clock");
  await time("04:28:51 PM");
  await p.keyboard.press("Escape");
  await screen.waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log(
    "PASS clock, zones, format, fullscreen & fallback, rotation, running timer, pause/resume, save, exit",
  );
} finally {
  await browser.close();
}
