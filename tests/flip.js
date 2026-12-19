import { setup } from "./browser.js";
import assert from "node:assert/strict";
for (const width of [320, 1366]) {
  const { p, browser, click, errors } = await setup(width, 812);
  try {
    const advance = async (n) =>
      p.clock.setFixedTime(
        new Date(Date.parse("2026-03-13T10:57:00Z") + n * 1000),
      );
    const flipping = async (locator) => {
      await locator.locator(".leaves").first().waitFor({ state: "attached" });
      assert.equal(
        await locator
          .locator(".leaves")
          .first()
          .evaluate((el) => getComputedStyle(el, "::before").animationName),
        "fold-away",
      );
      assert.equal(
        await locator
          .locator(".leaves")
          .first()
          .evaluate((el) => getComputedStyle(el, "::after").animationName),
        "fold-in",
      );
    };
    await advance(1);
    await flipping(p.locator(".clock-readout"));
    await click("Focus");
    await click("Stopwatch");
    await click("Start focus");
    await p
      .locator("dialog[open]")
      .last()
      .getByRole("button", { name: "Start focus", exact: true })
      .click();
    const dial = p.locator(".dial strong").first();
    await advance(64);
    await p.waitForFunction(
      () => document.querySelector(".dial strong")?.innerText === "01:03",
    );
    await flipping(dial);
    await click("Pause");
    await advance(69);
    await p.waitForTimeout(1200);
    assert.equal(await dial.innerText(), "01:03");
    await click("Resume");
    await advance(71);
    await p.waitForFunction(
      () => document.querySelector(".dial strong")?.innerText === "01:05",
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await advance(72);
    await p.waitForFunction(
      () => document.querySelector(".dial strong")?.innerText === "01:06",
    );
    assert.equal(
      await dial.evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    p.once("dialog", (d) => d.accept());
    await click("Discard");
    await click("Countdown");
    await click("Start focus");
    const dialog = p.locator("dialog[open]").last();
    await dialog.locator('[name="duration"]').fill("90");
    await dialog
      .getByRole("button", { name: "Start focus", exact: true })
      .click();
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await advance(73);
    await p.waitForFunction(
      () => document.querySelector(".dial strong")?.innerText === "01:29:59",
    );
    await flipping(dial);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      "clock, stopwatch, pause, resume, reduced motion, 90-minute countdown",
    );
  } finally {
    await browser.close();
  }
}
