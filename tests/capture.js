import { setup } from "./browser.js";
const { browser, p, click, errors } = await setup(1671, 941);
async function shot(name, w, h) {
  await p.setViewportSize({ width: w, height: h });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(160);
  await p.screenshot({ path: "docs/" + name + ".png" });
  console.log(
    name,
    await p.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
      [...document.querySelectorAll("section,button,header,main,aside")]
        .filter((x) => x.scrollWidth > x.clientWidth + 2)
        .map((x) => x.className + " " + x.innerText.slice(0, 14))
        .slice(0, 8),
    ]),
  );
}
try {
  await shot("home", 1366, 850);
  await shot("phone", 375, 812);
  await click("Explore demo");
  await shot("demo-phone", 390, 844);
  await shot("desktop", 1440, 940);
  await click("Settings");
  await shot("settings", 1671, 941);
} finally {
  console.log(errors);
  await browser.close();
}
