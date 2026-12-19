// With no location the original 06:00–18:00 local illustration is retained.
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function daylight(atmos, now = new Date(), solar) {
  const auto = !atmos || atmos === "Follow local time";
  const hours = auto
    ? (solar?.hours ?? now.getHours() + now.getMinutes() / 60)
    : atmos === "Moonlight"
      ? 0
      : 8;
  const distance = Math.abs(hours - 12);
  const light = ease((7.15 - distance) / 1.8);
  const noon = ease((4.25 - distance) / 2.85);
  const angle = ((hours - 6) * Math.PI) / 12;
  const x = 502 + 300 * clamp((hours - 6) / 12);
  // The far ridge slopes up towards the right of the illustration.
  const horizon = 263 - (x - 502) * 0.18;
  const y =
    horizon - 146 * Math.sin(angle) + 130 * Math.max(0, -Math.sin(angle));
  return {
    scene:
      light === 0
        ? "moon"
        : hours >= 16.5
          ? "sunset"
          : hours < 7
            ? "sunrise"
            : "sun",
    x,
    y,
    light,
    noon,
    dusk: ease((hours - 14) / 3) * (1 - noon),
  };
}
