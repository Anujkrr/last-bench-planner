import { setup } from "./browser.js";
import { tourSteps } from "../src/tourSteps.js";
import assert from "node:assert/strict";
const { browser, p, errors } = await setup(375, 812);
try {
  p.setDefaultTimeout(15000);
  await p.evaluate(() => {
    // Keep real decoding and media events, only speed up the clips.
    window.completed = [];
    window.Audio = class extends Audio {
      constructor() {
        super();
        window.guide = this;
        this.addEventListener("playing", () => {
          this.playbackRate = 8;
        });
        this.addEventListener("ended", () =>
          completed.push(new URL(this.src).pathname.split("/").pop()),
        );
      }
    };
  });
  await p.locator(".tourLaunch").click();
  await p.locator(".tourPicker select").selectOption("hi");
  await p.waitForFunction(
    () => guide.currentTime > 1 && guide.src.endsWith("hi-1.mp3"),
  );
  await p.locator(".tourPlay").click();
  const stopped = await p.evaluate(() => guide.paused);
  assert.ok(stopped);
  await p.waitForTimeout(1500);
  assert.equal(await p.locator(".tourCard").getAttribute("data-stage"), "1");
  await p.locator(".tourPlay").click();
  await p.waitForFunction(() => !guide.paused && guide.currentTime >= 1);
  for (let n = 1; n <= tourSteps.length; n++) {
    await p.waitForFunction(
      (step) =>
        document.querySelector(".tourCard")?.dataset.stage === String(step) &&
        guide.src.endsWith("hi-" + step + ".mp3") &&
        !guide.paused &&
        guide.currentTime > 0.01,
      n,
    );
    if (n === 3) {
      // Simulate playback being interrupted without an ended event.
      await p.evaluate(() => guide.pause());
    }
    if (n % 5 === 0) console.log("Auto narration reached step", n);
  }
  await p.locator('.tourMeta[data-audio="ended"]').waitFor();
  assert.deepEqual(
    await p.evaluate(() => completed),
    tourSteps.map((_, i) => "hi-" + (i + 1) + ".mp3"),
  );
  assert.deepEqual(errors, []);
  await p.locator(".tourButtons .primary").click();
  await p.locator(".tourDialog").waitFor({ state: "detached" });
  console.log(
    "PASS all Hindi steps spoke in order without Next, including pause and an interruption",
  );
} finally {
  await browser.close();
}
