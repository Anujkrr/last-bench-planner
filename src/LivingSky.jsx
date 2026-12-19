import { useSky } from "./LocalSky";
import React from "react";
import { daylight } from "./daylight";

// Trace the fixed peaks in illustration coordinates. The animated sky is
// clipped to this contour so the sun disappears behind the actual ridges.
const ridge = `0,241 28,245 36,200 47,244 80,255 105,268 115,241 126,268 146,271 154,267 164,270 191,260 200,265 220,259 227,260 241,251 263,263 277,262 295,271 323,268 339,274 360,273 371,279 393,279 435,282 454,272 466,273 486,266 497,261 521,268 550,266 561,261 571,262 597,246 609,250 626,238 635,240 653,226 676,232 690,219 698,221 723,200 751,213 766,210 773,204 795,211 805,204 839,217 858,205 866,207 885,188 896,190 912,178 927,178 949,157 967,164 978,156 1003,167 1031,155 1062,134 1076,138 1109,118 1126,102 1136,105 1166,79 1187,73 1218,47 1233,35 1264,60 1288,80 1306,86 1314,96 1337,95 1375,123 1398,116 1411,126 1420,122 1441,136 1453,132 1479,149 1493,156 1513,150 1527,157 1566,143 1588,158 1600,155 1622,165 1643,154 1656,161 1688,142 1706,150 1730,138 1754,154 1774,152`;
const horizon =
  "polygon(0 0," +
  ridge
    .split(" ")
    .map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return (
        ((x / 1774) * 100).toFixed(3) +
        "% " +
        (((y * 4.08) / 1774) * 100).toFixed(3) +
        "%"
      );
    })
    .join(",") +
  ",100% 0)";

const flock = [
  [0, 0, 1, 0],
  [2.3, -2.7, 0.83, -0.32],
  [-2.7, 2.7, 0.74, -0.61],
  [-5, -1, 0.65, -0.18],
  [4.6, 1.8, 0.75, -0.49],
];

function Birds() {
  return (
    <div className="sky-flock">
      {flock.map(([left, top, scale, lag], i) => (
        <svg
          key={i}
          viewBox="-18 -13 36 26"
          className="sky-bird"
          style={{
            left: left + "%",
            top: top + "%",
            width: "max(" + scale * 2.25 + "%, " + scale * 11 + "px)",
            "--beat": 3.95 + 0.137 * i + "s",
            "--lag": lag + "s",
          }}
        >
          <path className="wing" d="M0 1 Q-6 -9 -17 -8 Q-8 -6 -1 3Z" />
          <path className="wing" d="M0 1 Q8 -8 17 -6 Q9 -6 1 3Z" />
          <path d="M-5 3 Q-2 0 2 1 L6 2 L3 2.6 Q1 4 -5 3" />
        </svg>
      ))}
    </div>
  );
}

const Stars = React.memo(function Stars() {
  return (
    <div className="night-stars">
      {Array.from({ length: 58 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61.803) % 100) + "%",
            top: 1 + ((i * i * 3.17 + i * 9.73) % 49) + "%",
            width: (i % 9 === 1 ? 2.2 : 1.3) + "px",
            animationDelay: -((i * 1.79) % 8) + "s",
            animationDuration: 3.8 + ((i * 1.43) % 4.6) + "s",
          }}
        />
      ))}
    </div>
  );
});

export function LivingSky({ mode }) {
  const { solar, weather } = useSky();
  const { scene, light, noon, x, y, dusk } = daylight(mode, new Date(), solar);
  const cover = weather?.cloud ?? 0;
  const view = React.useRef(null);
  React.useEffect(() => {
    const element = view.current;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={view}
      className="panorama"
      aria-hidden="true"
      data-scene={scene}
      data-muted={mode === "Subtle"}
    >
      <div
        className="alpine"
        data-weather={weather?.kind}
        style={{
          "--light": light,
          "--cover": cover,
          "--sparkle": (1 - light) ** 3 * (1 - cover) ** 2,
          "--drift": weather
            ? Math.max(45, 165 - weather.wind * 3) + "s"
            : "120s",
          "--wind": weather
            ? Math.max(27, 106 - weather.wind * 2) + "s"
            : "74s",
          "--noon": noon,
          "--dusk": dusk,
          "--sun-x": (100 * x) / 1774 + "%",
          "--sun-y": (100 * y * 4.08) / 1774 + "%",
        }}
      >
        <div className="sunlit-slope" />
        <div className="alpine-sky" style={{ clipPath: horizon }}>
          <div className="day-glow" />
          <div className="solar-path" key={mode}>
            <div className="solar-disc" />
          </div>
          <div className="lunar-disc" />
          {light < 1 && cover < 1 && <Stars />}
          <div className="cloud-bank" />
          <div className="sky-clouds cirrus" />
          <div className="sky-clouds wisp" />
        </div>
        <Birds />
        {["Rain", "Snow"].includes(weather?.kind) && (
          <div className="precipitation" />
        )}
      </div>
    </div>
  );
}
