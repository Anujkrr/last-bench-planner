import { setup } from "./browser.js";
import assert from "node:assert/strict";

for (const width of [320, 1366]) {
  const { browser, p, click, errors } = await setup(width, 850);
  try {
    const ctx = p.context(),
      origin = new URL(p.url()).origin;
    const native = process.env.LIVE && process.env.ENGINE !== "webkit";
    const pos = { latitude: 28.6139, longitude: 77.209 };
    if (native) {
      await ctx.setGeolocation(pos);
      await ctx.grantPermissions(["geolocation"], { origin });
    } else
      await p.evaluate(
        (coords) =>
          Object.defineProperty(navigator, "geolocation", {
            configurable: true,
            value: { getCurrentPosition: (success) => success({ coords }) },
          }),
        pos,
      );
    const requests = [];
    await p.route("https://api.open-meteo.com/**", (route) => {
      requests.push(route.request().url());
      return route.fulfill({
        json: {
          current: {
            weather_code: 63,
            cloud_cover: 90,
            wind_speed_10m: 15,
            time: Date.parse("2026-03-13T10:57:00Z") / 1000,
          },
        },
      });
    });
    await click("Settings");
    await click("Use my location");
    const report = p.locator(".local-sky");
    await report.locator("time").first().waitFor();
    assert.deepEqual(await report.locator("time").allTextContents(), [
      "06:33",
      "18:28",
    ]);
    assert.equal(requests.length, 0);
    await p.getByLabel("Live weather").check();
    await p.locator('[data-weather="Rain"]').waitFor({ state: "attached" });
    const q = new URL(requests[0]).searchParams;
    assert.equal(q.get("latitude"), "28.6");
    assert.equal(q.get("longitude"), "77.2");
    assert.equal(requests.length, 1);
    assert.ok(
      !(await p.evaluate(() =>
        JSON.stringify([localStorage, sessionStorage]).includes("28.6139"),
      )),
    );
    if (process.env.EVIDENCE)
      await report.screenshot({
        path: process.env.EVIDENCE + "/settings-" + width + ".png",
      });
    await p.keyboard.press("Escape");
    if (process.env.EVIDENCE)
      await p
        .locator(".overview")
        .screenshot({ path: process.env.EVIDENCE + "/rain-" + width + ".png" });
    await click("Settings");
    await click("Forget location");
    assert.equal(await p.locator("[data-weather]").count(), 0);
    assert.equal(await p.locator(".solar-times").count(), 0);
    await p.evaluate(() =>
      Object.defineProperty(navigator, "geolocation", {
        configurable: true,
        value: { getCurrentPosition: (_, fail) => fail({ code: 1 }) },
      }),
    );
    await click("Use my location");
    await report.getByText(/Location unavailable/).waitFor();
    await report.locator("summary").click();
    await report.locator('[name="lat"]').fill("28.6139");
    await report.locator('[name="lon"]').fill("77.209");
    await click("Apply");
    await report.locator("time").first().waitFor();
    await p.route("https://api.open-meteo.com/**", (r) =>
      r.fulfill({ json: {} }),
    );
    await p.getByLabel("Live weather").check();
    await report.getByText(/Weather unavailable/).waitFor();
    assert.equal(await report.locator("time").count(), 2);
    await p.keyboard.press("Escape");
    await p.clock.setFixedTime(new Date("2026-03-13T23:00:00+05:30"));
    await p.reload({ waitUntil: "networkidle" });
    const stars = p.locator(".night-stars i");
    await stars.first().waitFor();
    assert.ok((await stars.count()) > 20);
    const opacity = () =>
      stars.first().evaluate((el) => getComputedStyle(el).opacity);
    const base = await opacity();
    await p.waitForTimeout(410);
    assert.notEqual(base, await opacity());
    if (process.env.EVIDENCE)
      await p
        .locator(".overview")
        .screenshot({
          path: process.env.EVIDENCE + "/night-" + width + ".png",
        });
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await stars.first().evaluate((el) => getComputedStyle(el).animationName),
      "none",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      native ? "browser simulated position" : "mock position",
      "opt-in, local solar times, weather rounding, rain, revoke, denied, manual, fallback, twinkle, reduced motion",
    );
  } finally {
    await browser.close();
  }
}
