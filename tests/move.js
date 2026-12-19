import { setup } from "./browser.js";
import assert from "node:assert/strict";
const { p, browser, errors } = await setup(1366, 810);
p.setDefaultTimeout(7000);
const bot = p.locator(".tourLaunch"),
  card = p.locator(".tourCard"),
  grip = p.locator(".buddyMove");
const box = async (el) => {
  await el.waitFor();
  return el.boundingBox();
};
const fits = async (el) => {
  const b = await box(el),
    { width, height } = p.viewportSize();
  assert.ok(
    b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height,
    JSON.stringify(b),
  );
};
const drag = async (el, x, y) => {
  const from = await box(el);
  await p.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await p.mouse.down();
  await p.mouse.move(x, y, { steps: 6 });
  await p.mouse.up();
};
try {
  const initial = await box(bot);
  await drag(bot, 480, 340);
  const moved = await box(bot);
  assert.ok(moved.x < 500 && moved.y < 350 && moved.x > 300 && moved.y > 240);
  assert.equal(await card.count(), 0);
  await p.reload();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  const fresh = await box(bot);
  assert.ok(Math.abs(fresh.x - moved.x) < 3 && Math.abs(fresh.y - moved.y) < 3);
  await bot.press("ArrowLeft");
  assert.ok((await box(bot)).x < fresh.x);
  await bot.press("Home");
  assert.ok(Math.abs((await box(bot)).x - initial.x) < 3);
  await grip.click();
  assert.ok((await box(bot)).x < 24);
  await drag(grip, 1350, 20);
  await fits(bot);
  assert.equal(await card.count(), 0);
  await p.setViewportSize({ width: 375, height: 812 });
  await p.waitForTimeout(150);
  await fits(bot);
  const session = await p.context().newCDPSession(p);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 1,
  });
  const touch = (type, x, y) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }],
    });
  async function swipe(el, toX, toY) {
    const entry = await box(el);
    const x = entry.x + entry.width / 2,
      y = entry.y + entry.height / 2;
    await touch("touchStart", x, y);
    for (let i = 1; i <= 6; i++)
      await touch(
        "touchMove",
        x + ((toX - x) * i) / 6,
        y + ((toY - y) * i) / 6,
      );
    await touch("touchEnd");
    await p.waitForTimeout(100);
  }
  await swipe(p.locator(".tourLaunch svg"), 66, 388);
  assert.equal(await card.count(), 0);
  assert.ok((await box(bot)).x < 60 && (await box(bot)).y > 290);
  assert.equal(await p.evaluate(() => scrollY), 0);
  const b = await box(bot);
  await touch("touchStart", b.x + 25, b.y + 24);
  await touch("touchEnd");
  const before = await box(card);
  await swipe(p.locator(".cardMove"), 172, 125);
  assert.ok((await box(card)).y < before.y - 150);
  await swipe(p.locator(".editBuddy"), 100, 700);
  assert.equal(await p.locator(".buddyDialog").count(), 0);
  await fits(card);
  await p.locator(".tourButtons .primary").click();
  assert.equal(await card.getAttribute("data-stage"), "2");
  await p.locator(".editBuddy").click();
  await p.locator(".buddyGrid button").nth(3).click();
  await p.locator(".moodList button").nth(2).click();
  await p.locator(".buddyDialog .primary").click();
  await p.keyboard.press("Escape");
  await p.reload();
  await p.locator(".tourLaunch [data-buddy=bunny][data-mood=star]").waitFor();
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await p
      .locator(".tourLaunch .buddyHead")
      .evaluate((e) => getComputedStyle(e).animationName),
    "none",
  );
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1024, 768],
    [1366, 810],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(120);
    await fits(bot);
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS mouse, touch, keyboard, corners, saved position, rotation, drag vs tap, movable panel, mood and reduced motion",
  );
} finally {
  await browser.close();
}
