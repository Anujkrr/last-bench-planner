import test from "node:test";
import assert from "node:assert/strict";
import { solarDay, weatherFor } from "../src/solar.js";
import { daylight } from "../src/daylight.js";

test("Approximate seasonal horizon crossings in UTC, including across UTC midnight", () => {
  for (const [lat, lon, day, rise, set] of [
    [28.6139, 77.209, "2026-06-21", "2026-06-20T23:54Z", "2026-06-21T13:52Z"],
    [28.6139, 77.209, "2026-12-21", "2026-12-21T01:39Z", "2026-12-21T11:59Z"],
    [51.507, -0.128, "2026-06-21", "2026-06-21T03:43Z", "2026-06-21T20:21Z"],
    [-33.87, 151.21, "2026-12-21", "2026-12-20T18:41Z", "2026-12-21T09:05Z"],
  ]) {
    const loc = { lat, lon };
    const noon = new Date((Date.parse(rise) + Date.parse(set)) / 2);
    const s = solarDay(noon, loc);
    assert.ok(Math.abs(s.sunrise - Date.parse(rise)) < 180000, day);
    assert.ok(Math.abs(s.sunset - Date.parse(set)) < 180000, day);
    assert.ok(Math.abs(s.hours - 12) < 0.15);
    assert.equal(daylight(undefined, noon, s).scene, "sun");
    for (const [stamp, scene] of [
      [s.sunrise, "sunrise"],
      [s.sunset, "sunset"],
    ]) {
      const time = new Date(stamp);
      assert.equal(daylight(undefined, time, solarDay(time, loc)).scene, scene);
    }
  }
});
test("Midnight sun and polar night do not invent event times", () => {
  const loc = { lat: 78.2, lon: 15.6 };
  assert.equal(solarDay(new Date("2026-06-21T10:00Z"), loc).polar, "Polar day");
  assert.equal(
    solarDay(new Date("2026-12-21T10:00Z"), loc).polar,
    "Polar night",
  );
});
test("Weather maps rain, snow and fog, rejects stale or malformed replies", () => {
  const at = Date.now(),
    data = {
      weather_code: 0,
      cloud_cover: 7,
      time: at / 1000,
      wind_speed_10m: 3,
    };
  for (const [code, kind] of [
    [0, "Clear sky"],
    [45, "Fog"],
    [61, "Rain"],
    [73, "Snow"],
    [95, "Rain"],
  ])
    assert.equal(weatherFor({ ...data, weather_code: code }, at).kind, kind);
  assert.throws(() => weatherFor(data, at + 7200000));
  assert.throws(() => weatherFor({ ...data, cloud_cover: 105 }, at));
});
