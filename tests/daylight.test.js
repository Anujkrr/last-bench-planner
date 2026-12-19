import assert from "node:assert/strict";
import test from "node:test";
import { daylight } from "../src/daylight.js";

const at = (h, m = 0, mode = "Follow local time") =>
  daylight(mode, new Date(2026, 2, 13, h, m));
test("Local clock, horizon crossings and gradual travel across the valley", () => {
  assert.equal(at(0).scene, "moon");
  assert.equal(at(6).scene, "sunrise");
  assert.equal(at(12).scene, "sun");
  assert.equal(at(18).scene, "sunset");
  assert.equal(at(22).scene, "moon");
  assert.ok(Math.abs(at(6).y - 263) < 1);
  assert.ok(Math.abs(at(18).y - 209) < 1);
  assert.ok(at(12).y < at(9).y && at(12).y < at(16).y);
  assert.deepEqual(at(0), at(24));
  for (let minute = 1; minute < 1440; minute++) {
    const a = at(0, minute - 1),
      b = at(0, minute);
    assert.ok(Math.abs(a.light - b.light) < 0.015);
    assert.ok(b.x >= a.x && b.x - a.x < 1);
    assert.ok(Math.abs(b.y - a.y) < 1.3);
  }
});
test("Fixed atmosphere choices ignore the local clock", () => {
  for (const mode of ["Ambient", "Moonlight", "Subtle"])
    assert.deepEqual(at(2, 0, mode), at(14, 0, mode));
});
