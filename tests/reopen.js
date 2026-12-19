import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Use a disposable disk profile so the second process cannot share page state.
const base = process.env.LIVE || "http://terminal.local:4173/";
const profile = await mkdtemp(join(tmpdir(), "study-profile-"));
try {
  for (const width of [1366, 320]) {
    const context = await chromium.launchPersistentContext(profile, {
      executablePath: process.env.CHROME || "/usr/bin/chromium",
      viewport: { width, height: 812 },
      timezoneId: "Asia/Kolkata",
    });
    try {
      const p = context.pages()[0] || (await context.newPage());
      p.setDefaultTimeout(10000);
      if (!process.env.LIVE)
        await p.route(base + "**", (r) =>
          r.fulfill({
            path: resolve(
              "dist",
              new URL(r.request().url()).pathname.slice(1) || "index.html",
            ),
          }),
        );
      await p.clock.setFixedTime(new Date("2026-03-13T10:57:00Z"));
      await p.goto(base);
      const button = (name) =>
        p.getByRole("button", { name, exact: true }).first().click();
      await p.locator("nav").waitFor();
      if (width === 1366) {
        await button("Log study");
        await p.locator("dialog [name=subject]").fill("Algebra");
        await p.locator("dialog [name=minutes]").fill("45");
        await button("3");
        await button("Save session");
        await p.locator(".subjects .subject").first().waitFor();
      } else {
        await button("Progress");
        await button("History");
        await p.locator(".record").first().waitFor();
        assert.equal(await p.locator(".record").count(), 1);
        assert.match(await p.locator(".record").innerText(), /Algebra/);
        assert.match(await p.locator(".record").innerText(), /45m/);
        console.log(
          "PASS Chromium closed and reopened with the same profile, 45m Algebra retained",
        );
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await rm(profile, { force: true, recursive: true });
}
