import { setup } from "./browser.js";
import assert from "node:assert/strict";
import { readStore } from "../src/model.js";
const { p, browser, click, btn, check, errors } = await setup(390, 844);
try {
  await click("Explore demo");
  await click("Settings");
  const [dl] = await Promise.all([
    p.waitForEvent("download"),
    p.locator(".settings").getByText("Export", { exact: true }).click(),
  ]);
  const path = await dl.path();
  const raw = await (await import("node:fs/promises")).readFile(path, "utf8");
  assert.equal(readStore(raw).sessions.length, 14);
  const accept = () => p.once("dialog", (d) => d.accept());
  accept();
  await click("Reset data");
  await check("No sessions yet.");
  await click("Settings");
  accept();
  await p.locator("input[type=file]").setInputFiles(path);
  await p.locator(".settings").waitFor({ state: "hidden" });
  await check("80%");
  await click("Settings");
  let alertText = "";
  p.once("dialog", async (d) => {
    alertText = d.message();
    await d.accept();
  });
  await p.locator("input[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":-1}'),
  });
  await p.waitForTimeout(300);
  assert.match(alertText, /Invalid/);
  await p.keyboard.press("Escape");
  await check("80%");
  await click("Exit demo");
  await check("No sessions yet.");
  assert.deepEqual(errors, []);
  console.log(
    "PASS JSON export, confirmed reset, valid restore, invalid backup, demo separation",
  );
} finally {
  await browser.close();
}
