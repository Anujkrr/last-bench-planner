// NOAA solar equations. All calculation times are UTC milliseconds.
// Standard sunrise includes 0.833 degrees for refraction and solar radius.
const rad = Math.PI / 180,
  day = 86400000,
  minute = 60000;
function ephemeris(ms) {
  const t = (ms / day - 10957.5) / 36525;
  const l = (280.46646 + t * (36000.76983 + 0.0003032 * t)) * rad;
  const m = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * rad;
  const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const omega = (125.04 - 1934.136 * t) * rad;
  const c =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * Math.sin(m) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * m) +
    0.000289 * Math.sin(3 * m);
  const lambda = l + (c - 0.00569 - 0.00478 * Math.sin(omega)) * rad;
  const obliquity =
    (23.43929111 - 0.013004167 * t + 0.00256 * Math.cos(omega)) * rad;
  const y = Math.tan(obliquity / 2) ** 2;
  const eqTime =
    (4 / rad) *
    (y * Math.sin(2 * l) -
      2 * e * Math.sin(m) +
      4 * e * y * Math.sin(m) * Math.cos(2 * l) -
      0.5 * y * y * Math.sin(4 * l) -
      1.25 * e * e * Math.sin(2 * m));
  return {
    eqTime,
    declination: Math.asin(Math.sin(obliquity) * Math.sin(lambda)),
  };
}
export function solarDay(now, { lat, lon }) {
  const ms = +now,
    phi = lat * rad;
  // Anchor to civil noon near the device, including the hour around midnight
  // when the civil and solar dates can differ. Remote places use solar time.
  const offset = -now.getTimezoneOffset() / 1440;
  const correction = offset - lon / 360;
  const shift = correction - Math.round(correction);
  const solarDate = Math.floor(
    ms / day + lon / 360 + (Math.abs(shift) < 0.125 ? shift : 0),
  );
  const meanNoon = (solarDate + 0.5 - lon / 360) * day;
  function crossing(direction) {
    let instant = meanNoon;
    for (let i = 0; i < 3; i++) {
      const { eqTime, declination: d } = ephemeris(instant);
      const cosH =
        (Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(d)) /
        (Math.cos(phi) * Math.cos(d));
      if (Math.abs(cosH) > 1) return null;
      instant =
        meanNoon + minute * ((direction * 4 * Math.acos(cosH)) / rad - eqTime);
    }
    return instant;
  }
  const sunrise = crossing(-1),
    sunset = crossing(1);
  const { eqTime, declination: d } = ephemeris(ms);
  const angle = (((ms - meanNoon) / minute + eqTime) / 4) * rad;
  const elevation =
    Math.asin(
      Math.min(
        1,
        Math.max(
          -1,
          Math.sin(phi) * Math.sin(d) +
            Math.cos(phi) * Math.cos(d) * Math.cos(angle),
        ),
      ),
    ) / rad;
  if (sunrise == null || sunset == null) {
    return {
      polar: elevation >= -0.833 ? "Polar day" : "Polar night",
      hours: elevation >= -0.833 ? 12 : 0,
    };
  }
  // Scale the illustration's arc to the actual interval of daylight.
  const hours =
    ms < sunrise
      ? Math.max(0, 6 + (ms - sunrise) / 3600000)
      : ms > sunset
        ? Math.min(24, 18 + (ms - sunset) / 3600000)
        : 6 + (12 * (ms - sunrise)) / (sunset - sunrise);
  return { sunrise, sunset, hours };
}
export function weatherFor(current, ms) {
  const {
    weather_code: code,
    cloud_cover: cloud,
    wind_speed_10m: wind,
    time,
  } = current || {};
  if (
    ![code, cloud, wind, time].every(Number.isFinite) ||
    cloud < 0 ||
    cloud > 100 ||
    wind < 0 ||
    code < 0 ||
    code > 99 ||
    Math.abs(ms - time * 1000) > 5400000
  )
    throw Error("Unavailable weather");
  const kind =
    code === 45 || code === 48
      ? "Fog"
      : (code >= 71 && code <= 77) || code === 85 || code === 86
        ? "Snow"
        : code >= 51
          ? "Rain"
          : cloud >= 65
            ? "Cloudy"
            : cloud >= 25
              ? "Partly cloudy"
              : "Clear sky";
  return {
    kind,
    cloud: Math.max(
      cloud / 100,
      ["Rain", "Snow", "Fog"].includes(kind) ? 0.78 : 0,
    ),
    wind,
    time,
  };
}
