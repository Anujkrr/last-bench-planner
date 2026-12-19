import { setup } from "./browser.js";
import assert from "node:assert/strict";

for (const width of [320, 375, 1366]) {
  const { browser, p, errors } = await setup(width, 824);
  try {
    const sky = p.locator(".panorama");
    const scene = async (hour, expected) => {
      await p.clock.setFixedTime(new Date("2026-03-13T" + hour + ":00+05:30"));
      await p.evaluate(() =>
        document.dispatchEvent(new Event("visibilitychange")),
      );
      await p.locator('.panorama[data-scene="' + expected + '"]').waitFor();
    };
    await scene("06:00", "sunrise");
    await p.reload();
    await sky.waitFor();
    const al = p.locator(".alpine");
    const height = () =>
      al.evaluate((el) => parseFloat(el.style.getPropertyValue("--sun-y")));
    const low = await height();
    const sample = () =>
      sky.evaluate((el) =>
        [".cirrus", ".wisp", ".sky-flock", ".wing"].map(
          (sel) => getComputedStyle(el.querySelector(sel)).transform,
        ),
      );
    const start = await sample();
    await p.waitForTimeout(360);
    const end = await sample();
    for (let i = 0; i < 4; i++)
      assert.notEqual(start[i], end[i], "check animation " + i);
    if (process.env.EVIDENCE)
      await sky.screenshot({
        path: process.env.EVIDENCE + "/sunrise-" + width + ".png",
      });
    await scene("12:00", "sun");
    assert.ok((await height()) < low - 25);
    await scene("18:00", "sunset");
    assert.ok((await height()) > 40);
    await scene("22:00", "moon");
    await p.emulateMedia({ reducedMotion: "reduce" });
    const reduced = await sample();
    await p.waitForTimeout(220);
    assert.deepEqual(await sample(), reduced);
    assert.equal(
      await sky.evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      "moving clouds, flock and wings, local sunrise, noon, sunset, night without reload, reduced motion",
    );
  } finally {
    await browser.close();
  }
}
