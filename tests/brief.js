import { setup } from "./browser.js";
import assert from "node:assert/strict";

// Compare what the student sees with independent expected values from IAIB.
for (const [width, height] of [
  [320, 568],
  [1366, 820],
]) {
  const { browser, p, click, errors } = await setup(width, height);
  try {
    const alerts = p.locator(".alerts").first();
    const modal = p.locator("dialog[open]").last();
    const action = (name) =>
      modal.getByRole("button", { name, exact: true }).click();
    const fill = (name, value) =>
      modal.locator('[name="' + name + '"]').fill(String(value));
    const target = async (n) => {
      await click("Set weekly target");
      await fill("target", n);
      await action("Save target");
    };
    const add = async (subject, date, minutes, rating) => {
      await click("Log study");
      await fill("subject", subject);
      await fill("date", date);
      await fill("minutes", minutes);
      await action(String(rating));
      await action("Save session");
    };
    const compare = async (percent, short, gap) => {
      const text = await alerts.innerText();
      assert.ok(
        text.includes(
          short
            ? "You’re " + short + " short of this week’s target."
            : "Weekly target reached.",
        ),
        text,
      );
      const match = text.match(/You haven’t studied Science for (\d+) days/);
      assert.equal(match?.[1] ?? null, gap === null ? null : String(gap), text);
      assert.equal(
        await p.locator(".weekly progress").first().getAttribute("value"),
        String(Math.min(percent, 100)),
      );
      assert.match(
        await p.locator(".weekly").first().innerText(),
        new RegExp(percent + "%"),
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    await click("Explore demo");
    assert.match(await alerts.innerText(), /You’re 6h short/);
    assert.match(await alerts.innerText(), /Science for 4 days/);
    await click("Exit demo");
    await target(10);
    await add("Maths", "2026-03-06", 150, 4);
    await add("Maths", "2026-03-07", 120, 4);
    await add("Science", "2026-03-10", 60, 2);
    await compare(30, "7h", 3);
    await p.reload();
    await compare(30, "7h", 3);
    if (process.env.EVIDENCE)
      await alerts.screenshot({
        path: process.env.EVIDENCE + "/alerts-" + width + ".png",
      });
    await add("Science", "2026-03-13", 45, 3);
    await compare(37.5, "6h 15m", null);
    await click("History");
    const rows = p.locator(".record");
    assert.equal(await rows.count(), 4);
    await p.locator(".filters input[type=search]").fill("sci");
    await p.locator(".filters select").selectOption({ label: "Science" });
    await p.locator(".filters input[type=date]").first().fill("2026-03-10");
    await p.locator(".filters input[type=date]").last().fill("2026-03-10");
    assert.equal(await rows.count(), 1);
    assert.match(await rows.first().innerText(), /1h/);
    await click("Clear filters");
    await rows
      .first()
      .getByRole("button", { name: "Edit", exact: true })
      .click();
    await fill("minutes", 30);
    await action("Save session");
    await click("Home");
    await compare(35, "6h 30m", null);
    await click("History");
    p.once("dialog", (d) => d.accept());
    await rows
      .first()
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await click("Home");
    await compare(30, "7h", 3);
    await target(2);
    await compare(150, null, 3);
    await target(10);
    await compare(30, "7h", 3);
    await p.clock.setFixedTime(new Date("2026-03-13T18:30:01Z"));
    await p.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange")),
    );
    await alerts
      .getByText(/Science for 4 days/)
      .first()
      .waitFor();
    await compare(10, "9h", 4);
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      "demo priority, 7-day window, combined filters, editing, deletion, 150%, local midnight",
    );
  } finally {
    await browser.close();
  }
}
