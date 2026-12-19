import { setup } from "./browser.js";
import { fresh, key } from "../src/model.js";
import assert from "node:assert/strict";
const { p, browser, click, fill, errors, check } = await setup();
p.setDefaultTimeout(6500);
const raw = () => p.evaluate((k) => localStorage.getItem(k), key);
let alerts = [];
p.on("dialog", async (d) => {
  alerts.push(d.message());
  await d.accept();
});
try {
  const x = {
    id: "a",
    date: "2026-03-10",
    subject: "Science",
    confidence: 2,
    minutes: 1440,
    created: 10,
  };
  const d = {
    ...fresh(),
    version: 1,
    sessions: [x, { ...x, id: "b", created: 11, minutes: 1 }],
  };
  const inject = async (text) => {
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, text]);
    await p.reload();
    await p.locator("nav").waitFor();
  };
  await inject(JSON.stringify(d));
  await check("Check historical study time.");
  await click("History");
  await click("Delete");
  assert.equal(JSON.parse(await raw()).version, 2);
  assert.equal(JSON.parse(await raw()).sessions.length, 1);
  assert.equal(
    await p.evaluate(
      (k) => JSON.parse(localStorage.getItem(k + ".v1")).sessions.length,
      key,
    ),
    2,
  );
  await click("Theme");
  await click("Settings");
  await click("Restore previous save");
  assert.equal(JSON.parse(await raw()).prefs.theme, undefined);
  await click("Settings");
  const upload = async (v) => {
    await p.locator("input[type=file]").setInputFiles({
      name: "check.json",
      mimeType: "application/json",
      buffer: Buffer.from(v),
    });
    await p.waitForTimeout(200);
  };
  const text = await raw();
  await upload(text);
  assert.equal(alerts.at(-1), "Already recorded.");
  await upload(JSON.stringify(d));
  assert.match(alerts.at(-1), /Invalid backup/);
  assert.equal(await raw(), text);
  await p.keyboard.press("Escape");
  await inject("{bad");
  await check("Storage could not be read.");
  await click("Theme");
  assert.equal(await raw(), "{bad");
  await inject(text);
  await p.evaluate(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await click("Theme");
  assert.match(alerts.at(-1), /Could not save/);
  assert.equal(await raw(), text);
  console.log(
    "PASS v1 migration, historical warning, snapshot, duplicate and invalid restore, corruption and quota",
  );
  await p.reload();
  const other = await p.context().newPage();
  if (!process.env.LIVE)
    await other.route(p.url() + "**", async (r) => {
      const name = new URL(r.request().url()).pathname.slice(1) || "index.html";
      await r.fulfill({ path: "dist/" + name });
    });
  await other.clock.setFixedTime(new Date("2026-03-13T10:57:00Z"));
  await other.goto(p.url());
  await other.locator("nav").waitFor();
  await click("Start focus");
  await p.locator("dialog .primary").click();
  await other.locator(".float").waitFor();
  const timer = JSON.parse(await raw()).timer.id;
  await other.getByRole("button", { name: "Pause", exact: true }).click();
  await p.getByRole("button", { name: "Resume", exact: true }).waitFor();
  assert.equal(JSON.parse(await raw()).timer.id, timer);
  await click("Focus");
  await click("Discard");
  assert.equal(JSON.parse(await raw()).timer, null);
  await other.locator(".float").waitFor({ state: "detached" });
  console.log("PASS two tabs synchronize start, pause and discard");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
