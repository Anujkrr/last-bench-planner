import assert from "node:assert/strict";
import { setup } from "./browser.js";
for (const width of [320, 390, 1366]) {
  const { browser, p, click, errors } = await setup(width, 820);
  try {
    const panel = p.locator("dialog[open]").last();
    const press = (name) =>
      panel.getByRole("button", { name, exact: true }).click();
    const field = (name) => panel.locator('[name="' + name + '"]');
    const dateBox = p.locator(".calendar input[type=date]");
    await click("Calendar");
    await dateBox.fill("2024-01-31");
    await click("Next");
    assert.equal(await dateBox.inputValue(), "2024-02-29");
    await click("Fullscreen");
    await press("Close");
    assert.equal(await p.locator("dialog[open]").count(), 0);
    await click("Fullscreen");
    await p.keyboard.press("Escape");
    await dateBox.waitFor();
    assert.equal(await dateBox.inputValue(), "2024-02-29");
    await click("Plan study");
    assert.equal(await field("date").inputValue(), "2024-02-29");
    await field("name").fill("Science");
    await press("Save plan");
    await click("Day");
    await click("Mark complete");
    await click("Edit");
    await field("name").fill("Physics");
    await press("Save plan");
    assert.equal(
      await p
        .locator(".planRow button[aria-pressed]")
        .getAttribute("aria-pressed"),
      "true",
    );
    await p.locator(".planLog").click();
    assert.equal(await field("date").inputValue(), "2024-02-29");
    assert.equal(await field("subject").inputValue(), "Physics");
    await field("minutes").fill("40");
    await press("4");
    await press("Save session");
    await p.locator(".planLog").click();
    assert.equal(await field("minutes").inputValue(), "40");
    await field("minutes").fill("50");
    await press("Save session");
    await click("History");
    assert.equal(await p.locator(".record").count(), 1);
    assert.match(await p.locator(".record").innerText(), /50m/);
    await click("Calendar");
    await click("Fullscreen");
    await panel.locator('button[aria-label^="2026-03-13"]').click();
    await press("Close");
    await press("Exit fullscreen");
    await dateBox.waitFor();
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS calendar close, leap day, plan edit, plan logging and nested dialog",
      width,
    );
  } finally {
    await browser.close();
  }
}
