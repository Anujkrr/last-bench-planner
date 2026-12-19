import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, click, errors } = await setup();
try {
  await click("Explore demo");
  await click("Settings");
  await p
    .locator(".settings")
    .getByRole("button", { name: "A+", exact: true })
    .click();
  await p.keyboard.press("Escape");
  let issues = [];
  for (const lang of ["hi", "en", "mix"]) {
    await p.locator("header select").selectOption(lang);
    for (const width of [
      320, 360, 375, 390, 430, 540, 600, 768, 820, 960, 1024, 1051, 1180, 1240,
      1280, 1366, 1440, 1500, 1600, 1920,
    ]) {
      await p.setViewportSize({ width, height: 900 });
      const overflow = await p.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        [
          ...document.querySelectorAll(
            "section,aside,header,.lab .segment button,.clock,.count,.goal,.focus strong",
          ),
        ]
          .filter((e) => e.scrollWidth - e.clientWidth > 3 && e.clientWidth)
          .map((e) => e.className + " " + e.innerText.slice(0, 14)),
      ]);
      if (overflow[0] || overflow[1].length)
        issues.push([lang, width, ...overflow]);
    }
  }
  console.log(JSON.stringify(issues));
  assert.equal(issues.filter((x) => x[2]).length, 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
