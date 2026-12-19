import { setup } from "./browser.js";
import assert from "node:assert/strict";
import { tourSteps } from "../src/tourSteps.js";

const { browser, p, errors } = await setup(375, 812);
p.setDefaultTimeout(10000);
try {
  // Remove the Web Speech API so the browser must play the built-in recordings.
  await p.evaluate(() => {
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args);
        window.track = this;
      }
    };
  });
  const ui = (s) => p.locator(s);
  const click = (s) => ui(s).click();
  const playing = async (clip) => {
    await p.waitForFunction(
      (path) =>
        window.track?.src.endsWith("/guide/" + path + ".mp3") &&
        !track.paused &&
        track.currentTime > 0.08 &&
        !track.muted &&
        track.volume > 0,
      clip,
    );
    assert.equal(await ui(".tourMeta").getAttribute("data-audio"), "playing");
  };
  const silence = () =>
    p.waitForFunction(() => track.paused && !track.getAttribute("src"));
  await click(".tourLaunch");
  await playing("en-1");
  await ui(".tourPicker select").selectOption("hi");
  await playing("hi-1");
  await click(".tourSpeak");
  await silence();
  await click(".tourButtons .primary");
  await silence();
  await click(".tourSpeak");
  await playing("hi-2");
  await click(".tourReplay");
  await playing("hi-2");
  await ui(".tourPicker select").selectOption("mix");
  await playing("mix-2");
  await click(".editBuddy");
  await silence();
  assert.equal(await ui(".buddyGrid button").count(), 5);
  assert.equal(await ui(".buddyLooks button").count(), 4);
  for (const [i, id] of ["dog", "cat", "panda", "bunny", "bot"].entries()) {
    await ui(".buddyGrid button").nth(i).click();
    assert.equal(await ui(".buddyHero svg").getAttribute("data-buddy"), id);
  }
  await p.setViewportSize({ width: 320, height: 568 });
  await ui(".buddyGrid button").nth(2).click();
  await ui(".buddyLooks button").nth(2).click();
  await click(".buddyName button");
  assert.ok(await ui(".buddyName input").inputValue());
  await ui(".buddyName input").fill("Mango पांडा");
  await p.keyboard.press("ArrowLeft");
  assert.equal(await ui(".tourIndex select").inputValue(), "1");
  assert.ok(
    await ui(".buddyDialog").evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await click(".buddyDialog .primary");
  await playing("mix-2");
  await p.keyboard.press("Escape");
  await silence();
  await p.reload();
  assert.equal(await ui(".tourLaunch svg").getAttribute("data-buddy"), "panda");
  assert.equal(await ui(".tourLaunch svg").getAttribute("data-look"), "crown");
  // Explicit playback denial should display a retry action, even without local speech.
  await p.evaluate(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: undefined,
      configurable: true,
    });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      HTMLMediaElement.prototype.play = play;
      window.track = this;
      return Promise.reject(new DOMException("blocked", "NotAllowedError"));
    };
  });
  await click(".tourLaunch");
  await ui('.tourMeta[data-audio="error"]').waitFor();
  await click(".tourReplay");
  await playing("en-1");
  assert.equal(await ui(".editBuddy b").textContent(), "Mango पांडा");
  await click(".editBuddy");
  await ui(".buddyName input").fill("cancel");
  await p.keyboard.press("Escape");
  assert.equal(await ui(".editBuddy b").textContent(), "Mango पांडा");
  await p.keyboard.press("Escape");
  await silence();
  console.log(
    "PASS default speech, change language, mute, replay, blocked playback, exit and saved buddies",
  );
  // Decode each actual track. Require several seconds of non-silent signal.
  const results = await p.evaluate(async (count) => {
    const decoder = new OfflineAudioContext(1, 1, 22050);
    const all = [];
    for (const lang of ["hi", "mix", "en"]) {
      for (let i = 1; i <= count; i += 3) {
        const batch = await Promise.all(
          [0, 1, 2]
            .filter((j) => j + i <= count)
            .map(async (j) => {
              const src = "./guide/" + lang + "-" + (i + j) + ".mp3";
              const r = await fetch(src);
              if (!r.ok) throw Error(src + " " + r.status);
              const audio = await decoder.decodeAudioData(
                await r.arrayBuffer(),
              );
              const samples = audio.getChannelData(0);
              let sum = 0;
              for (const v of samples) sum += v * v;
              return {
                src,
                seconds: audio.duration,
                rms: Math.sqrt(sum / samples.length),
              };
            }),
        );
        all.push(...batch);
      }
    }
    return all;
  }, tourSteps.length);
  assert.equal(results.length, tourSteps.length * 3);
  for (const r of results)
    assert.ok(
      r.seconds > 5 && r.seconds < 35 && r.rms > 0.01,
      JSON.stringify(r),
    );
  assert.deepEqual(errors, []);
  console.log("PASS", results.length, "recordings decoded with audio signal");
} finally {
  await browser.close();
}
