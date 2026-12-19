import { setup } from "./browser.js";
import assert from "node:assert/strict";

for (const [width, height] of [
  [320, 568],
  [390, 844],
]) {
  const { browser, p, click, errors } = await setup(width, height);
  try {
    const bg = (selector) =>
      p
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    const main = () =>
      p.locator("main").evaluate((el) => getComputedStyle(el).filter);
    const close = () => p.keyboard.press("Escape");
    const checkColor = async (value) => {
      await p.waitForFunction(
        (expected) =>
          getComputedStyle(document.querySelector(".welcomeLine .primary"))
            .backgroundColor === expected,
        value,
      );
      assert.equal(await main(), "none");
      assert.equal(await bg("nav [aria-current]"), value);
    };
    const green = "rgb(66, 104, 95)",
      purple = "rgb(112, 97, 168)";
    await checkColor(green);
    assert.equal(await bg(".focus .round"), "rgb(182, 87, 36)");
    await click("Settings");
    await click("Monochrome");
    await close();
    await p.reload();
    assert.equal(await main(), "grayscale(1)");
    await click("Settings");
    assert.equal(
      await p.locator(".swatches").evaluate((el) => {
        for (let n = el; n; n = n.parentElement)
          if (getComputedStyle(n).filter.includes("grayscale")) return true;
        return false;
      }),
      false,
    );
    await click("#7061a8");
    await close();
    await checkColor(purple);
    await p.reload();
    await checkColor(purple);
    await click("Settings");
    await click("Monochrome");
    await click("Color");
    await close();
    await checkColor(purple);
    await click("Settings");
    await click("#42685f");
    await click("System");
    await close();
    await p.emulateMedia({ colorScheme: "dark" });
    await checkColor("rgb(145, 181, 164)");
    await p.emulateMedia({ colorScheme: "light" });
    await checkColor(green);
    assert.deepEqual(errors, []);
    console.log(
      "PASS fresh color, monochrome, palette, persistence and system theme",
      width,
    );
  } finally {
    await browser.close();
  }
}
