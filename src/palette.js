export const defaultAccent = "#42685f";
export const swatches = [
  defaultAccent,
  "#bc7048",
  "#7061a8",
  "#3476a5",
  "#b74a61",
  "#202426",
];

export function selectedAccent(value) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
    ? value.toLowerCase()
    : defaultAccent;
}

// Use opaque RGB values even on mobile browsers without CSS color-mix().
// Keep the chosen hue, adjusting only as far as needed for readable text.
function luminance(channels) {
  return channels.reduce((total, channel, i) => {
    const v = channel / 255;
    const linear = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    return total + [0.2126, 0.7152, 0.0722][i] * linear;
  }, 0);
}

export function accentFor(prefs, dark) {
  if (prefs.mono === true) return dark ? "#dadada" : "#252525";
  const hex = selectedAccent(prefs.accent);
  if (hex === defaultAccent) return dark ? "#91b5a4" : defaultAccent;
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let n = 0; n <= 20; n++) {
    const adjusted = rgb.map((c) =>
      Math.round(c + (((dark ? 255 : 0) - c) * n) / 20),
    );
    const lightness = luminance(adjusted);
    if (dark ? lightness >= 0.3 : lightness <= 0.15) {
      return (
        "#" + adjusted.map((c) => c.toString(16).padStart(2, "0")).join("")
      );
    }
  }
  return dark ? "#91b5a4" : defaultAccent;
}
