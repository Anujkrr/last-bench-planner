import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, btn, click, fill, txt, check, errors } = await setup();
try {
  await click("Set weekly target");
  await fill("target", 10);
  await click("Save target");
  async function add(subject, minutes, date, rate) {
    await click("New");
    if (
      (await p.getByText("Log study", { exact: true }).count()) &&
      !(await p.locator("input[name=minutes]").count())
    )
      await p.locator("dialog").getByText("Log study").click();
    await fill("subject", subject);
    await fill("minutes", minutes);
    await fill("date", date);
    if (rate) await click(String(rate));
    await click("Save session");
  }
  await add("  ", -4, "2026-03-14");
  await check("Enter a subject.");
  await check("Choose a valid date up to today.");
  await check("Choose a rating");
  await check("whole minutes");
  await fill("subject", "Science");
  await fill("minutes", 0);
  await fill("date", "2026-03-10");
  await click("2");
  await click("Save session");
  await check("whole minutes");
  await fill("minutes", 60);
  await click("Save session");
  await add("Maths", 120, "2026-03-07", 5);
  await add("Maths", 120, "2026-03-06", 4);
  await p.reload();
  await btn("Progress").waitFor();
  await check("30%");
  await check("7h");
  await click("History");
  assert.equal(await p.locator(".record").count(), 3);
  assert.match(await p.locator(".record").first().innerText(), /Science/);
  await p.locator(".filters input[type=search]").fill("math");
  assert.equal(await p.locator(".record").count(), 2);
  await click("Clear filters");
  await p.locator(".filters select").selectOption({ label: "Science" });
  assert.equal(await p.locator(".record").count(), 1);
  await click("Clear filters");
  await p.locator(".filters input[type=date]").first().fill("2026-03-07");
  await p.locator(".filters input[type=date]").last().fill("2026-03-10");
  assert.equal(await p.locator(".record").count(), 2);
  await click("Home");
  await add("Science", 45, "2026-03-13", 3);
  await check("37.5%");
  await check("6h 15m");
  await click("History");
  await click("Edit");
  await fill("minutes", 420);
  await click("Save session");
  await click("Home");
  await check("100%");
  await check("Weekly target reached");
  await click("History");
  p.once("dialog", (d) => d.accept());
  await click("Delete");
  await click("Home");
  await check("30%");
  for (const width of [1366, 320, 375, 390]) {
    await p.setViewportSize({ width, height: 812 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  }
  assert.deepEqual(errors, []);
  console.log("PASS browser core");
} catch (e) {
  console.log((await txt()).slice(0, 1100));
  throw e;
} finally {
  await browser.close();
}
