import React, { useEffect, useRef, useState } from "react";
import {
  Clock3,
  Timer,
  Maximize2,
  X,
  Play,
  Pause,
  Check,
  Square,
  RotateCcw,
  Sun,
} from "lucide-react";
import { useApp, Btn } from "./core";
import { pad } from "./model";
import Flip from "./Flip";
import { SolarTimes } from "./LocalSky";
import "./timeView.css";

// Request fullscreen directly in the click gesture. The viewport-sized dialog
// remains available if the host blocks fullscreen or the API isn't present.
export function openDisplay(show, tab) {
  const root = document.documentElement;
  const owned = !!(
    document.fullscreenEnabled &&
    !document.fullscreenElement &&
    root.requestFullscreen
  );
  let pending;
  if (owned) {
    try {
      pending = root
        .requestFullscreen({ navigationUI: "hide" })
        .catch(() => {});
    } catch {}
  }
  show("timeView", { tab, owned, pending });
}

function useClock() {
  const { p, locale } = useApp();
  const [date, set] = useState(() => new Date());
  useEffect(() => {
    let id;
    function update() {
      clearTimeout(id);
      const now = new Date();
      set(now);
      id = setTimeout(update, 1010 - now.getMilliseconds());
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const h = p.utc ? date.getUTCHours() : date.getHours();
  const min = p.utc ? date.getUTCMinutes() : date.getMinutes();
  const hh = pad(p.hour24 ? h : h % 12 || 12);
  const mm = pad(min);
  const ss = pad(date.getSeconds());
  const period = p.hour24 ? "" : h >= 12 ? "PM" : "AM";
  const stamp = date.toLocaleDateString(locale, {
    timeZone: p.utc ? "UTC" : undefined,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return { hh, mm, ss, period, stamp };
}

function Zone() {
  const { p, pref, t } = useApp();
  const india = /Kolkata|Calcutta/.test(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  return (
    <div className="zone-select" role="group" aria-label={t("Time zone")}>
      {[india ? "IST" : t("Local"), "UTC"].map((zone, i) => (
        <Btn
          key={zone}
          aria-pressed={!!p.utc === !!i}
          onClick={() => pref({ utc: !!i })}
        >
          {zone}
        </Btn>
      ))}
    </div>
  );
}

export function Clock() {
  const { p, t, show } = useApp();
  const { hh, mm, ss, stamp, period } = useClock();
  return (
    <div className="clock">
      <Zone />
      <div
        className="clock-readout"
        role="timer"
        aria-label={hh + ":" + mm + ":" + ss + " " + period}
      >
        <Flip value={hh + ":" + mm} />
        <span className="period">
          {period}
          <Flip value={ss} />
        </span>
      </div>
      <SolarTimes utc={p.utc} />
      <b>{stamp}</b>
      <Btn
        className="clock-open"
        label={t("Fullscreen clock")}
        onClick={() => openDisplay(show, "clock")}
      >
        <Maximize2 />
      </Btn>
    </div>
  );
}

function Board({ value, period }) {
  const parts = value.split(":");
  return (
    <div
      className={"board " + (parts.length === 3 ? "triple" : "double")}
      role="timer"
      aria-label={period ? value + " " + period : value}
    >
      {parts.map((v, i) => (
        <React.Fragment key={parts.length - i}>
          {i > 0 && <i className="pair-colon" aria-hidden="true" />}
          <div className="pair">
            <Flip value={v} />
            {i === 0 && period && <span className="meridiem">{period}</span>}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

function LargeClock() {
  const { p, pref, t } = useApp();
  const { hh, mm, ss, period, stamp } = useClock();
  return (
    <div className="display-content big-clock">
      <div className="display-info">{stamp}</div>
      <Board value={hh + ":" + mm + ":" + ss} period={period} />
      <div className="display-buttons">
        <Zone />
        <div
          className="zone-select"
          role="group"
          aria-label={t("Clock format")}
        >
          {[false, true].map((v) => (
            <Btn
              key={String(v)}
              aria-pressed={!!p.hour24 === v}
              onClick={() => pref({ hour24: v })}
            >
              {v ? "24h" : "12h"}
            </Btn>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LargeTimer({
  value,
  mode,
  modes,
  a,
  run,
  done,
  toggle,
  stop,
  discard,
  limit,
  ms,
}) {
  const { t, pref } = useApp();
  const label = t(
    done ? "Save session" : run ? "Pause" : a ? "Resume" : "Start focus",
  );
  return (
    <div className="display-content big-timer">
      {a ? (
        <div className="display-info">
          <span>{t(done ? "Finished" : run ? "Studying" : "Paused")}</span>
          <b dir="auto">{a.subject || t(mode)}</b>
        </div>
      ) : (
        <div className="zone-select display-modes">
          {modes.map((m) => (
            <Btn
              key={m}
              aria-pressed={m === mode}
              onClick={() => pref({ mode: m })}
            >
              {t(m)}
            </Btn>
          ))}
        </div>
      )}
      <div className="timer-face">
        <Board value={value} />
        {a && !!limit && (
          <progress max={limit} value={ms} aria-label={t("Focus session")} />
        )}
      </div>
      <div className="display-buttons">
        {a && (
          <Btn
            className="stage-aux"
            label={t("Discard")}
            icon={RotateCcw}
            onClick={discard}
          />
        )}
        <Btn
          className="stage-play"
          icon={done ? Check : run ? Pause : Play}
          onClick={toggle}
        >
          {label}
        </Btn>
        {a && !done && (
          <Btn
            className="stage-aux"
            label={t("Stop & save")}
            icon={Square}
            onClick={stop}
          >
            <span>{t("Stop & save")}</span>
          </Btn>
        )}
      </div>
    </div>
  );
}

export function TimeView({ item, children }) {
  const { close, t } = useApp();
  const [tab, select] = useState(item.tab);
  const ref = useRef(null);
  useEffect(() => {
    const panel = ref.current;
    const root = document.documentElement;
    // Wait for the root to enter the top layer first. In WebKit a later
    // fullscreen transition would otherwise cover the modal and block taps.
    let active = true;
    Promise.resolve(item.pending).then(() => {
      if (active) panel.showModal();
    });
    const change = () => {
      if (item.owned && !document.fullscreenElement) close();
    };
    document.addEventListener("fullscreenchange", change);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      active = false;
      panel.close();
      if (item.owned)
        Promise.resolve(item.pending).then(() => {
          if (document.fullscreenElement === root)
            document.exitFullscreen().catch(() => {});
        });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="time-view"
      aria-label={t(tab === "clock" ? "Fullscreen clock" : "Fullscreen timer")}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
    >
      <div className="stage-layout">
        <div className="stage-tools">
          <div className="stage-brand">
            <Sun /> LAST BENCH
          </div>
          <div className="zone-select">
            <Btn
              icon={Clock3}
              aria-pressed={tab === "clock"}
              onClick={() => select("clock")}
            >
              {t("Clock")}
            </Btn>
            <Btn
              icon={Timer}
              aria-pressed={tab === "timer"}
              onClick={() => select("timer")}
            >
              {t("Timer")}
            </Btn>
          </div>
          <Btn
            className="stage-close"
            icon={X}
            label={t("Close")}
            onClick={close}
          />
        </div>
        {tab === "clock" ? <LargeClock /> : children}
      </div>
    </dialog>
  );
}
