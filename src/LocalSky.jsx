import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { MapPin, Sunrise, Sunset } from "lucide-react";
import { solarDay, weatherFor } from "./solar";
import { useApp } from "./core";

const skyContext = createContext({});
export const useSky = () => useContext(skyContext);
const tabKey = "lastbench.sky.permissions";
// Only consent flags survive a tab reload. Coordinates are never serialized.
function remember(value) {
  try {
    if (value) sessionStorage.setItem(tabKey, value);
    else sessionStorage.removeItem(tabKey);
  } catch {}
}
export function LocalSky({ children }) {
  const { p } = useApp();
  const auto = !p.atmos || p.atmos === "Follow local time";
  const [place, setPlace] = useState(null),
    [weather, setWeather] = useState(null),
    [live, setLive] = useState(false),
    [state, setState] = useState(""),
    [issue, setIssue] = useState(false);
  const request = useRef(0);
  const clear = useCallback(() => {
    ++request.current;
    setPlace(null);
    setWeather(null);
    setLive(false);
    setState("");
    setIssue(false);
    remember("");
  }, []);
  const locate = useCallback(
    (restore = false) => {
      const token = ++request.current;
      setState("Finding location…");
      const failed = () => {
        if (token !== request.current) return;
        clear();
        setState("Location unavailable. Allow location or enter coordinates.");
      };
      try {
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            if (token !== request.current) return;
            setPlace({ lat: coords.latitude, lon: coords.longitude });
            setState("");
            setLive(restore);
            remember(restore ? "weather" : "local");
          },
          failed,
          { timeout: 15000, maximumAge: 600000, enableHighAccuracy: false },
        );
      } catch {
        failed();
      }
    },
    [clear],
  );
  useEffect(() => {
    if (!auto) {
      clear();
      return;
    }
    let mounted = true,
      permission;
    let choice;
    try {
      choice = sessionStorage.getItem(tabKey);
    } catch {}
    const revoked = () => {
      if (permission.state !== "granted") clear();
    };
    navigator.permissions
      ?.query?.({ name: "geolocation" })
      .then((result) => {
        if (!mounted) return;
        permission = result;
        permission.addEventListener?.("change", revoked);
        if (result.state === "granted" && choice && !request.current)
          locate(choice === "weather");
      })
      .catch(() => {});
    return () => {
      mounted = false;
      permission?.removeEventListener?.("change", revoked);
    };
  }, [auto, clear, locate]);
  useEffect(() => {
    if (!place || !live || !auto) return;
    let active = true,
      controller,
      last = 0;
    async function load() {
      if (
        document.hidden ||
        (Date.now() - last < 1800000 && Date.now() >= last)
      )
        return;
      last = Date.now();
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const query = new URLSearchParams({
        latitude: place.lat.toFixed(1),
        longitude: place.lon.toFixed(1),
        current: "cloud_cover,weather_code,wind_speed_10m",
        timeformat: "unixtime",
      });
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?" + query,
          {
            signal: controller.signal,
            credentials: "omit",
            referrerPolicy: "no-referrer",
          },
        );
        if (!res.ok) throw Error();
        const data = weatherFor((await res.json()).current, Date.now());
        if (active) {
          setWeather(data);
          setIssue(false);
        }
      } catch {
        if (active) {
          setWeather(null);
          setIssue(true);
        }
      } finally {
        clearTimeout(timeout);
      }
    }
    load();
    const id = setInterval(load, 1800000);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      clearInterval(id);
      controller?.abort();
      document.removeEventListener("visibilitychange", load);
    };
  }, [live, place, auto]);
  const value = {
    place,
    solar: place && auto ? solarDay(new Date(), place) : null,
    weather: live && auto ? weather : null,
    live,
    state,
    issue,
    locate,
    clear,
    manual(lat, lon) {
      clear();
      setPlace({ lat, lon, manual: true });
    },
    changeLive(enabled) {
      setLive(enabled);
      setIssue(false);
      setWeather(null);
      if (!place.manual) remember(enabled ? "weather" : "local");
    },
  };
  return <skyContext.Provider value={value}>{children}</skyContext.Provider>;
}

export function SolarTimes({ utc = false }) {
  const { solar } = useSky(),
    { t, locale } = useApp();
  if (!solar) return null;
  if (solar.polar) return <small>{t(solar.polar)}</small>;
  const stamp = (ms) =>
    new Date(Math.round(ms / 60000) * 60000).toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: utc ? "UTC" : undefined,
    });
  return (
    <div className="solar-times">
      {[
        [Sunrise, "Sunrise", solar.sunrise],
        [Sunset, "Sunset", solar.sunset],
      ].map(([Icon, label, ms]) => (
        <div key={label}>
          <Icon size={17} aria-hidden="true" />
          <div>
            <small>{t(label)}</small>
            <time dateTime={new Date(ms).toISOString()}>{stamp(ms)}</time>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkySettings() {
  const { t, p, touring } = useApp();
  const {
    place,
    clear,
    locate,
    state,
    manual,
    live,
    changeLive,
    issue,
    weather,
  } = useSky();
  if (touring || (p.atmos && p.atmos !== "Follow local time")) return null;
  const busy = state === "Finding location…";
  return (
    <section className="local-sky">
      <b>
        <MapPin size={16} />
        {t("Local sky")}
      </b>
      {place ? (
        <>
          <SolarTimes />
          <small>
            {t(
              "Sun times in your device time zone. Location stays in this tab.",
            )}
          </small>
          <label className="inline">
            <input
              type="checkbox"
              checked={live}
              onChange={(e) => changeLive(e.target.checked)}
            />
            {t("Live weather")}
          </label>
          <small>
            {t("Weather shares coordinates rounded to 0.1° with")}{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
            . {t("No study data is shared.")}
          </small>
          {live && (
            <small role="status">
              {t(
                issue
                  ? "Weather unavailable. Local sun times still work."
                  : weather
                    ? weather.kind
                    : "Checking weather…",
              )}
            </small>
          )}
          <button type="button" className="text" onClick={clear}>
            {t("Forget location")}
          </button>
        </>
      ) : (
        <>
          <small>
            {t(
              "Use your location for local sunrise and sunset. Otherwise the sky follows a 6 AM to 6 PM schedule.",
            )}
          </small>
          <button
            type="button"
            className="outline"
            onClick={() => (busy ? clear() : locate())}
          >
            {t(busy ? "Cancel" : "Use my location")}
          </button>
          {state && <small role="status">{t(state)}</small>}
          {!busy && (
            <details>
              <summary>{t("Enter coordinates")}</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  manual(Number(f.get("lat")), Number(f.get("lon")));
                }}
              >
                <label>
                  {t("Latitude")}
                  <input
                    name="lat"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    required
                    placeholder="28.61"
                  />
                </label>
                <label>
                  {t("Longitude")}
                  <input
                    name="lon"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    required
                    placeholder="77.21"
                  />
                </label>
                <button className="outline">{t("Apply")}</button>
              </form>
            </details>
          )}
        </>
      )}
    </section>
  );
}
