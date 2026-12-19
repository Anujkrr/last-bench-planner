import { setup } from "./browser.js";
import assert from "node:assert/strict";

for (const width of [375, 1366]) {
  const { p, browser, click, errors } = await setup(width, 812);
  try {
    const art = p.locator(".panorama");
    const set = async (label) => {
      await click("Settings");
      await p
        .getByRole("combobox", { name: /Atmosphere/ })
        .selectOption({ label });
      await p.keyboard.press("Escape");
    };
    await p.clock.setFixedTime(new Date("2026-03-13T22:00:00+05:30"));
    await p.reload();
    assert.equal(await art.getAttribute("data-scene"), "moon");
    await set("Golden sun");
    await p.reload();
    assert.equal(await art.getAttribute("data-scene"), "sun");
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await art.evaluate(
        (el) => getComputedStyle(el, "::before").animationName,
      ),
      "none",
    );
    await set("Moonlight");
    assert.equal(await art.getAttribute("data-scene"), "moon");
    await set("Subtle");
    assert.equal(await art.getAttribute("data-muted"), "true");
    await set("Off");
    assert.equal(await art.count(), 0);
    await set("Follow local time");
    assert.equal(await art.getAttribute("data-scene"), "moon");
    await click("Settings");
    await click("Dark");
    await p.keyboard.press("Escape");
    await p.locator("header select").selectOption("hi");
    await p.evaluate(() => document.fonts.ready);
    if (process.env.EVIDENCE)
      await p.screenshot({
        path: process.env.EVIDENCE + "/dark-" + width + ".png",
        clip: { x: 0, y: 0, width, height: 410 },
      });
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      "day, moon, auto, off, subtle, reduced motion, preference persistence",
    );
  } finally {
    await browser.close();
  }
}
