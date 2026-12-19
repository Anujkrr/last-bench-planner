import { setup } from "./browser.js";
import assert from "node:assert/strict";
import { tourSteps } from "../src/tourSteps.js";

const { browser, p, click, errors } = await setup();
const launch = p.locator(".tourLaunch"),
  card = p.locator(".tourCard");
const next = card.locator(".primary"),
  stage = card.locator(".tourIndex select");
const snapshot = () => p.evaluate(() => JSON.stringify(localStorage));
try {
  await click("History");
  const search = p.locator(".filters input[type=search]");
  await search.fill("chem");
  const original = await snapshot();
  const issues = [];
  for (const [width, height, lang] of [
    [1366, 810, "en"],
    [375, 812, "hi"],
    [320, 568, "mix"],
    [844, 390, "hi"],
    [1024, 700, "en"],
    [568, 320, "en"],
    [1280, 720, "hi"],
  ]) {
    await p.setViewportSize({ width, height });
    await launch.click();
    await card.locator(".tourPicker select").selectOption(lang);
    for (const [index, step] of tourSteps.entries()) {
      assert.equal(await card.getAttribute("data-stage"), String(index + 1));
      assert.equal(await card.locator("h2").innerText(), step[lang][0]);
      const problem = await p.evaluate(async (selector) => {
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        const s = document.querySelector(".tourSpot").getBoundingClientRect();
        const card = document.querySelector(".tourCard"),
          b = card.getBoundingClientRect();
        const t = document
          .querySelector(".tourScene")
          .querySelector(selector)
          ?.getBoundingClientRect();
        const overlap = (a, b) =>
          Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
          Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        if (
          !t ||
          t.height < 5 ||
          s.width < 12 ||
          s.height < 10 ||
          overlap(s, b) > 0 ||
          overlap(s, t) <
            0.45 * Math.min(t.width * t.height, s.width * s.height) ||
          b.bottom > innerHeight + 1 ||
          b.right > innerWidth + 1 ||
          b.x < 0 ||
          b.y < 0 ||
          card.scrollWidth > card.clientWidth + 1
        )
          return { s: s.toJSON(), b: b.toJSON(), t: t?.toJSON() };
      }, step.target);
      if (problem) issues.push({ width, index, ...problem });
      if (step.target === ".planRow" && width === 375) {
        const size = await p.locator(".tourScene .planLog").boundingBox();
        assert.ok(
          size.width > 60 && size.height < 65,
          "Keep Hindi plan actions readable",
        );
      }
      await next.click();
    }
    await card.waitFor({ state: "detached" });
    assert.equal(await search.inputValue(), "chem");
    assert.equal(await snapshot(), original);
    console.log("Tour", width, height, lang, "complete");
  }
  assert.deepEqual(issues, []);
  await launch.click();
  await p.keyboard.press("ArrowRight");
  await card.locator(".tourButtons button").first().click();
  assert.equal(await stage.inputValue(), "0");
  await stage.selectOption("10");
  await p.keyboard.press("Escape");
  await card.waitFor({ state: "detached" });
  await launch.click();
  await card.getByText("Pause", { exact: true }).waitFor();
  await p.locator('.tourCard[data-stage="2"]').waitFor({ timeout: 20000 });
  await card.getByText("Pause", { exact: true }).click();
  await card.getByRole("button", { name: "Exit tour" }).click();
  assert.equal(await snapshot(), original);
  await p.setViewportSize({ width: 375, height: 812 });
  await click("Home");
  await click("Stopwatch");
  await click("Start focus");
  await p.locator("dialog input[name=subject]").fill("Maths");
  await p.locator("dialog .primary").click();
  await click("Home");
  await p.locator(".float").waitFor();
  const timer = await snapshot();
  assert.equal(await launch.count(), 0); // Hidden throughout focus
  await p.clock.setFixedTime(new Date("2026-03-13T10:59:00Z"));
  await p.keyboard.press("Escape");
  await p.locator(".float").getByText("02:00").waitFor();
  assert.equal(await snapshot(), timer);
  assert.deepEqual(errors, []);
  console.log(
    "PASS Tour Bot, all topics, sample isolation, navigation and auto mode",
  );
} finally {
  await browser.close();
}
