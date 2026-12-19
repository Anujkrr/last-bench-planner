import { setup } from "./browser.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const width of [320, 375, 1366]) {
  const { browser, p, click, errors } = await setup(width, 850);
  try {
    const dlg = p.locator("dialog[open]").last();
    const fill = (name, value) =>
      dlg.locator("[name=" + name + "]").fill(String(value));
    const act = (name) =>
      dlg.getByRole("button", { name, exact: true }).click();
    if (process.env.OLD_RECORDS) {
      const old = readFileSync(process.env.OLD_RECORDS, "utf8");
      await p.evaluate(
        (data) => localStorage.setItem("lastbench.v1", data),
        old,
      );
      await p.reload();
      await p.locator("nav").waitFor();
      assert.deepEqual(
        await p.evaluate(
          () => JSON.parse(localStorage.getItem("lastbench.v1")).sessions,
        ),
        JSON.parse(old).sessions,
      );
    } else {
      await click("Set weekly target");
      await fill("target", 10);
      await act("Save target");
      for (const [subject, date, minutes, rating] of [
        ["Science", "2026-03-10", 60, 2],
        ["Maths", "2026-03-13", 120, 2],
        ["Science", "2026-03-12", 30, 5],
      ]) {
        await click("Log study");
        await fill("subject", subject);
        await fill("date", date);
        await fill("minutes", minutes);
        await act(String(rating));
        await act("Save session");
      }
    }
    const panel = p.locator(".weak").first();
    async function verify(names, pct) {
      await panel.waitFor();
      assert.deepEqual(
        (await panel.locator(".low").allInnerTexts())
          .map((x) => x.split(" · ").slice(0, 2).join(" "))
          .sort(),
        names,
      );
      assert.equal(
        await p.locator(".weekly progress").first().getAttribute("value"),
        String(pct),
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    const tied = ["Maths 2/5", "Science 2/5"];
    await verify(tied, 35);
    await p.reload();
    await verify(tied, 35);
    await click("Progress");
    await verify(tied, 35);
    assert.match(
      await p.locator(".weekly").first().innerText(),
      /3.5 \/ 10 hrs/,
    );
    assert.match(
      await p
        .locator(".subjects .subject")
        .filter({ hasText: "Science" })
        .first()
        .innerText(),
      /1h 30m · 3.5\/5/,
    );
    if (process.env.EVIDENCE)
      await panel.screenshot({
        path: process.env.EVIDENCE + "/f5-" + width + ".png",
      });
    await click("History");
    await p
      .locator(".record")
      .last()
      .getByRole("button", { name: "Edit", exact: true })
      .click();
    await act("4");
    await act("Save session");
    await click("Home");
    await verify(["Maths 2/5"], 35);
    await click("History");
    p.once("dialog", (d) => d.accept());
    await p
      .locator(".record")
      .first()
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await click("Home");
    await verify(["Science 4/5"], 15);
    assert.deepEqual(errors, []);
    console.log(
      "PASS F5",
      width,
      process.env.OLD_RECORDS ? "upgrade" : "entry",
      "reload, tie 2/5, average 3.5/5, 210/600 (35%), edit, delete (15%)",
    );
  } finally {
    await browser.close();
  }
}
