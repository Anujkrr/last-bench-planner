import Flip from "./Flip";
import { openDisplay, LargeTimer } from "./TimeView";
import React, { useEffect, useState, useRef } from "react";
import {
  AlarmClock,
  FlaskConical,
  Play,
  Pause,
  Square,
  SlidersHorizontal,
  Timer,
  RotateCcw,
  Plus,
  Trash2,
  Clock3,
  Check,
  Volume2,
  Expand,
} from "lucide-react";
import { pad, iso, date, uid } from "./model";
import { useApp, Panel, Btn, Field, Dialog, data, choices } from "./core";
import { PlanRow, state } from "./goals";
import { pause } from "./duration";
import { objective } from "./learning";
export const elapsed = (a) =>
  a
    ? Math.min(
        a.limit || Infinity,
        a.elapsed + (a.start ? Math.max(0, Date.now() - a.start) : 0),
      )
    : 0;
const display = (n) =>
  [Math.floor(n / 3600) || null, Math.floor(n / 60) % 60, n % 60]
    .filter((v) => v !== null)
    .map(pad)
    .join(":");
const modes = ["Pomodoro", "Stopwatch", "Countdown"];
function useSecond() {
  let [, set] = useState(0);
  useEffect(() => {
    let i = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
}
export function TimerSetup({ item = {}, onReturn }) {
  let { db, p, save, close, t, show } = useApp(),
    mode = item.duration ? "Countdown" : p.mode || "Pomodoro";
  return (
    <Dialog title="Focus session" onDismiss={onReturn}>
      <form
        onSubmit={(e) => {
          let v = data(e),
            minutes = +v.duration || 0;
          const timer = {
            ...objective(item),
            id: uid(),
            notes: v.notes,
            objective: item.name || item.title || "",
            mode,
            subject: v.subject,
            goal: v.goal,
            topic: v.topic,
            limit: minutes * 60000,
            start: Date.now(),
            elapsed: 0,
          };
          if (
            !db.timer &&
            save({
              ...db,
              prefs: item.duration ? p : { ...p, [mode]: minutes },
              timer,
            })
          ) {
            if (p.sound || p.ambient) enableAudio();
            if (onReturn) onReturn();
            else if (item.immersive) show("focus");
            else close();
          }
        }}
      >
        <b>{t(mode)}</b>
        {mode !== "Stopwatch" && (
          <Field
            type="number"
            min="1"
            max="1440"
            name="duration"
            label="Focus minutes"
            required
            value={item.duration || p[mode] || 25}
          />
        )}
        <Field
          name="subject"
          label="Subject"
          list="topics"
          value={item.subject || item.name}
        />
        <datalist id="topics">
          {[...new Set(db.sessions.map((x) => x.subject))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </datalist>
        <Field
          name="goal"
          label="Linked goal"
          options={choices(db, t)}
          value={item.goal}
        />
        <Field name="topic" label="Topic" value={item.topic} />
        <Field name="notes" label="Notes" value={item.notes} />
        <button className="primary">{t("Start focus")}</button>
      </form>
    </Dialog>
  );
}
export function Lab({ mini = false, floating = false, stage = false }) {
  const [setup, setSetup] = useState(false);
  useSecond();
  let { db, p, pref, t, save, show, go, kind } = useApp(),
    a = db.timer,
    mode = a?.mode || p.mode || "Pomodoro",
    ms = elapsed(a),
    done = a && a.limit > 0 && ms >= a.limit,
    run = a?.start && !done,
    limit = a ? a.limit : mode === "Stopwatch" ? 0 : (p[mode] || 25) * 60000,
    value = display(
      limit ? Math.ceil((limit - ms) / 1000) : Math.floor(ms / 1000),
    );
  const stop = () => {
    if (!a) return;
    const stopped = pause(a);
    if (!stopped.elapsed) return alert(t("No study time recorded."));
    if (!save({ ...db, timer: stopped })) return;
    show("entry", {
      ...objective(a),
      notes: a.notes || "",
      fromTimer: true,
      timerId: a.id,
      ms: stopped.elapsed,
      ranges: stopped.ranges,
      date: iso(new Date(JSON.parse(stopped.ranges)[0][0])),
    });
  };
  function toggle() {
    if (!a)
      return stage
        ? setSetup(true)
        : show("start", { immersive: kind === "focus" });
    if (p.ambient || p.sound) enableAudio();
    if (done) return stop();
    save({
      ...db,
      timer: run ? pause(a) : { ...a, start: Date.now() },
    });
  }
  function discard() {
    if (a) {
      if (confirm(t("Discard this timer?"))) save({ ...db, timer: null });
    } else pref({ [mode]: 25 });
  }
  const full = () => openDisplay(show, "timer");
  if (stage)
    return (
      <>
        <LargeTimer
          {...{
            a,
            mode,
            modes,
            run,
            done,
            stop,
            toggle,
            discard,
            limit,
            ms,
            value:
              limit >= 3600000 && value.length === 5 ? "00:" + value : value,
          }}
        />
        {setup && !a && <TimerSetup onReturn={() => setSetup(false)} />}
      </>
    );
  const play = (
    <Btn
      label={t(
        done ? "Save session" : run ? "Pause" : a ? "Resume" : "Start focus",
      )}
      onClick={toggle}
      icon={done ? Check : run ? Pause : Play}
      className="round primary"
    />
  );
  if (floating)
    return a ? (
      <div className="float" role="group" aria-label={t("Focus session")}>
        <Btn label={t("Fullscreen timer")} onClick={full}>
          <Flip value={value} />
        </Btn>
        {play}
        {!done && <Btn icon={Square} label={t("Stop & save")} onClick={stop} />}
      </div>
    ) : null;
  if (mini)
    return (
      <Panel
        cls="focus"
        title="Focus session"
        icon={Play}
        extra={
          a ? (
            <Btn onClick={() => go("Focus")} icon={Timer} label={t("Focus")} />
          ) : (
            play
          )
        }
      >
        <button
          className="timer-open"
          type="button"
          onClick={full}
          aria-label={t("Fullscreen timer")}
          title={t("Fullscreen timer")}
        >
          <strong>
            <Flip value={a ? value : "00:00:00"} />
          </strong>
          <Expand />
        </button>
        <small>{a?.subject || t(a ? mode : "Start a study session")}</small>
      </Panel>
    );
  return (
    <Panel
      title="Study Lab"
      cls="lab"
      icon={FlaskConical}
      extra={
        kind !== "focus" && (
          <Btn
            label={t("Focus mode")}
            icon={Expand}
            onClick={() => show("focus")}
          />
        )
      }
    >
      {!a ? (
        <div className="segment">
          {modes.map((m) => (
            <Btn
              key={m}
              aria-pressed={mode === m}
              onClick={() => pref({ mode: m })}
            >
              {t(m)}
            </Btn>
          ))}
        </div>
      ) : (
        <b>
          {t(mode)} · {a.subject || t("Study")}
          <small>
            {[a.objective, a.topic, a.notes].filter(Boolean).join(" · ")}
          </small>
        </b>
      )}
      <div className="dial">
        <button
          className="dial-open"
          aria-label={t("Fullscreen timer")}
          title={t("Fullscreen timer")}
          onClick={full}
        />
        <div>
          <small>
            {t(done ? "Finished" : run ? "Studying" : a ? "Paused" : "Focus")}
          </small>
          <strong role="timer" aria-label={value}>
            <Flip value={value} />
          </strong>
        </div>
      </div>
      <div className="split">
        <Btn
          icon={RotateCcw}
          disabled={!a && (mode === "Stopwatch" || (p[mode] || 25) === 25)}
          label={t(a ? "Discard" : "Reset")}
          onClick={discard}
        />
        {play}
        {a ? (
          !done ? (
            <Btn label={t("Stop & save")} icon={Square} onClick={stop}>
              {t("Stop & save")}
            </Btn>
          ) : (
            <span />
          )
        ) : (
          <Btn
            icon={SlidersHorizontal}
            label={t("Timer settings")}
            onClick={() => show("start", { immersive: kind === "focus" })}
          />
        )}
      </div>
      {done && (
        <small>{t("Save your session, then take a short break.")}</small>
      )}
      {!floating && (
        <div className="actions">
          <label className="inline">
            <input
              type="checkbox"
              checked={!!p.ambient}
              onChange={(e) => {
                enableAudio();
                pref({ ambient: e.target.checked });
              }}
            />
            {t("Rain sound")}
          </label>
          <label className="inline">
            <input
              type="checkbox"
              checked={!!p.sound}
              onChange={(e) => {
                enableAudio();
                pref({ sound: e.target.checked });
              }}
            />
            {t("Sound")}
          </label>
          <Btn icon={Expand} onClick={full}>
            {t("Fullscreen")}
          </Btn>
        </div>
      )}
    </Panel>
  );
}
let audio;
function enableAudio() {
  try {
    audio ??= new AudioContext();
    audio.resume();
  } catch {}
}
function ping(level) {
  if (!audio || level <= 0) return;
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.connect(g);
  g.connect(audio.destination);
  g.gain.value = level / 200;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.9);
  o.start();
  o.stop(audio.currentTime + 1);
}
function dueReminders(db, today, t) {
  const now = Date.now(),
    a = db.timer,
    p = db.prefs;
  const due = [];
  const ended = a?.limit && a.start && elapsed(a) >= a.limit;
  if (ended) due.push({ id: a.id, name: t("Finished") + " · " + t(a.mode) });
  for (const x of db.alarms
    .filter((x) => !x.disabled && x.at <= now)
    .sort((a, b) => a.at - b.at)) {
    due.push({ ...x, alarm: true });
  }
  for (const x of db.plans) {
    if (
      x.remind &&
      !x.done &&
      !x.skipped &&
      x.date === today &&
      new Date(x.date + "T" + x.time) <= now
    ) {
      due.push({
        id: x.reminderId || x.id,
        name: x.name,
        silent: true,
        source: x.id,
      });
    }
  }
  for (const x of db.revisions)
    if (
      x.remind &&
      x.date <= today &&
      new Date(x.date + "T" + (p.begin || "09:00")) <= now
    )
      due.push({
        id: x.reminderId || x.id,
        name: t("Revision") + " · " + x.subject,
        silent: true,
      });
  for (const x of db.goals) {
    if (x.remind && x.end === today && state(db, x, today) === "Active") {
      due.push({
        id: x.reminderId || x.id,
        name: x.name,
        silent: true,
        source: x.id,
      });
    }
  }
  if (!ended && p.checkin && a?.start && elapsed(a) >= p.checkin * 60000) {
    due.push({
      id:
        a.id +
        "-check-" +
        p.checkin +
        "-" +
        Math.floor(elapsed(a) / (p.checkin * 60000)),
      name: t("Can you recall what you just learned?"),
      silent: true,
    });
  }
  return due.filter((x) => !p["seen-" + x.id]);
}
export function Reminders() {
  const { db, p, save, t, today } = useApp();
  const [item, set] = useState(null);
  const announced = useRef(new Set());
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing || !p.ambient || !audio) return;
    const noise = audio.createBufferSource(),
      buf = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate),
      a = buf.getChannelData(0),
      gain = audio.createGain();
    for (let i = 1; i < a.length; i++)
      a[i] = a[i - 1] * 0.84 + (Math.random() - 0.5) * 0.16;
    noise.buffer = buf;
    noise.loop = true;
    gain.gain.value = (p.volume ?? 50) / 400;
    noise.connect(gain);
    gain.connect(audio.destination);
    noise.start();
    return () => {
      noise.stop();
      gain.disconnect();
    };
  }, [playing, p.ambient, p.volume]);
  useEffect(() => {
    if (p.quiet && !p.ambient) {
      play(false);
      set(null);
      return;
    }
    function tick() {
      play(
        !!db.timer?.start &&
          (!db.timer.limit || elapsed(db.timer) < db.timer.limit),
      );
      const due = p.quiet ? [] : dueReminders(db, today, t);
      const first = due[0] || null;
      set((previous) =>
        previous?.id === first?.id && previous?.name === first?.name
          ? previous
          : first,
      );
      // An outstanding silent reminder must never block a later timer or alarm.
      for (const v of due) {
        if (announced.current.has(v.id)) continue;
        announced.current.add(v.id);
        if (!v.silent && p.sound) ping(p.volume ?? 50);
        if (p.notifications && window.Notification?.permission === "granted") {
          try {
            new Notification("Last Bench", {
              body: v.name,
              silent: v.silent || !p.sound,
            });
          } catch {}
        }
      }
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [db, today]);
  function resolve(snooze) {
    let alarms = item.alarm
      ? db.alarms.filter((x) => x.id !== item.id)
      : [...db.alarms];
    if (item.alarm && ["Daily", "Weekly"].includes(item.repeat)) {
      const next = new Date(item.at);
      do {
        next.setDate(next.getDate() + (item.repeat === "Daily" ? 1 : 7));
      } while (+next <= Date.now());
      const { alarm, ...other } = item;
      alarms.push({ ...other, id: uid(), at: +next });
    }
    if (snooze)
      alarms.push({
        name: item.name,
        id: uid(),
        at: Date.now() + 300000,
        silent: !!item.silent,
      });
    const prefs = item.alarm ? p : { ...p, ["seen-" + item.id]: true };
    if (save({ ...db, alarms, prefs })) set(null);
  }
  return item ? (
    <div className="toast reminder" role="status">
      <span>{item.name}</span>
      <Btn onClick={() => resolve(true)}>{t("Snooze 5m")}</Btn>
      <Btn onClick={() => resolve(false)}>{t("Dismiss")}</Btn>
    </div>
  ) : null;
}
export function Alarms({ lab = false }) {
  const [edit, choose] = useState(null);
  let { db, t, p, pref, save, show, remove, locale } = useApp();
  return (
    <>
      <div className="grid">
        {lab && <Lab />}
        <Panel title="Alarms" icon={AlarmClock}>
          <form
            key={edit?.id || "new"}
            onSubmit={(e) => {
              let v = data(e),
                at = new Date(v.at).getTime();
              if (!Number.isFinite(at) || at <= Date.now())
                return alert(t("Choose a future time."));
              if (p.sound) enableAudio();
              if (
                save(
                  {
                    ...db,
                    alarms: [
                      ...db.alarms.filter((x) => x.id !== edit?.id),
                      { id: uid(), at, name: v.name, repeat: v.repeat },
                    ],
                  },
                  "Alarm saved",
                )
              ) {
                e.currentTarget.reset();
                choose(null);
              }
            }}
          >
            <Field
              name="name"
              value={edit?.name}
              label="Label"
              required
              pattern=".*\S.*"
            />
            <Field
              name="at"
              label="Date & time"
              type="datetime-local"
              value={
                edit
                  ? iso(new Date(edit.at)) +
                    "T" +
                    new Date(edit.at).toTimeString().slice(0, 5)
                  : ""
              }
              required
            />
            <Field
              name="repeat"
              label="Repeat"
              options={["Once", "Daily", "Weekly"]}
              value={edit?.repeat}
            />
            {edit && <Btn onClick={() => choose(null)}>{t("Cancel")}</Btn>}
            <button className="primary">{t("Set alarm")}</button>
          </form>
          {db.alarms.map((x) => (
            <div key={x.id} className="actions">
              <div>
                {x.name}
                <small>{new Date(x.at).toLocaleString(locale)}</small>
              </div>
              <Btn onClick={() => choose(x)}>{t("Edit")}</Btn>
              <Btn
                onClick={() =>
                  save({
                    ...db,
                    alarms: db.alarms.map((y) =>
                      y.id === x.id ? { ...y, disabled: !y.disabled } : y,
                    ),
                  })
                }
              >
                {t(x.disabled ? "Enable" : "Disable")}
              </Btn>
              <Btn
                icon={Trash2}
                label={t("Delete")}
                onClick={() => remove("alarms", x)}
              />
            </div>
          ))}
        </Panel>
      </div>
      <Panel title="Reminders" icon={Volume2}>
        <p>
          {t(
            "Keep this tab open. A suspended or closed browser may miss alarms.",
          )}
        </p>
        {["quiet", "sound", "notifications"].map((k, i) => (
          <label className="inline" key={k}>
            <input
              type="checkbox"
              checked={!!p[k]}
              onChange={async (e) => {
                let on = e.target.checked;
                if (on && k === "notifications") {
                  try {
                    if (
                      (await window.Notification?.requestPermission()) !==
                      "granted"
                    )
                      throw Error();
                  } catch {
                    return alert(t("Notifications unavailable."));
                  }
                }
                if (on && k === "sound") enableAudio();
                pref({ [k]: on });
              }}
            />
            {t(["Quiet mode", "Sound", "Browser notifications"][i])}
          </label>
        ))}
        <label>
          {t("Volume")}
          <input
            type="range"
            value={p.volume ?? 50}
            onChange={(e) => {
              enableAudio();
              pref({ volume: +e.target.value });
            }}
          />
        </label>
        <label>
          {t("Silent recall check-in")}
          <select
            value={p.checkin || 0}
            onChange={(e) => pref({ checkin: +e.target.value })}
          >
            {[0, 5, 10, 15, 25, 45, 60].map((n) => (
              <option key={n} value={n}>
                {n ? n + " min" : t("Off")}
              </option>
            ))}
          </select>
        </label>
      </Panel>
      <Panel
        title="Planned"
        icon={Clock3}
        extra={
          <Btn icon={Plus} onClick={() => show("plan")}>
            {t("Plan study")}
          </Btn>
        }
      >
        {db.plans.map((x) => (
          <PlanRow key={x.id} x={x} />
        ))}
      </Panel>
    </>
  );
}
