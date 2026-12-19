import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Pencil,
  RotateCcw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Context, useApp, Btn } from "./core";
import { sample } from "./demo";
import { stats } from "./model";
import { translate } from "./i18n";
import { tourSteps } from "./tourSteps";

import { Avatar, BuddyEditor, loadBuddy, buddyName } from "./buddy";
import { BuddyLauncher, useMove, cardHint } from "./move";
import { useNarration } from "./narration";
const controls = {
  en: [
    "Edit buddy",
    "Replay",
    "Mute",
    "Listen",
    "Audio unavailable. Tap replay or check your connection.",
    "Buddy",
  ],
  hi: [
    "बडी बदलें",
    "फिर सुनें",
    "म्यूट",
    "सुनें",
    "आवाज़ नहीं चली। फिर सुनें दबाएँ या इंटरनेट जाँचें।",
    "बडी",
  ],
  mix: [
    "Buddy badlo",
    "Phir suno",
    "Mute",
    "Suno",
    "Awaaz nahi aayi. Phir suno dabao ya internet check karo.",
    "Buddy",
  ],
};
const languages = { en: "English", hi: "हिन्दी", mix: "Hinglish" };
const labels = {
  en: [
    "Tour Bot",
    "Previous",
    "Next",
    "Finish",
    "Exit tour",
    "Jump to a topic",
    "Tour language",
    "Resume",
    "Pause",
    "Read aloud",
    "Mute tour",
  ],
  hi: [
    "टूर बॉट",
    "पीछे",
    "आगे",
    "पूरा करें",
    "टूर बंद करें",
    "विषय चुनें",
    "टूर की भाषा",
    "चलाएँ",
    "रोकें",
    "सुनें",
    "आवाज़ बंद करें",
  ],
  mix: [
    "Tour Bot",
    "Peeche",
    "Aage",
    "Finish",
    "Tour band karo",
    "Topic chuno",
    "Tour ki bhasha",
    "Chalao",
    "Roko",
    "Suno",
    "Awaaz band karo",
  ],
};

export function TourBot({ Surface, small }) {
  const { db, p, today, page, t } = useApp();
  const [topic, begin] = useState(0);
  const help =
    {
      Home: 20,
      Calendar: 6,
      Timetable: 21,
      Goals: 9,
      Revision: 23,
      Syllabus: 22,
      "Mistake notebook": 24,
      Progress: 14,
      History: 11,
      Tests: 24,
      Alarms: 16,
      Workspace: 17,
      Tree: 13,
      Dashboard: 14,
      "Weekly review": 8,
    }[page] ?? 0;
  const [open, setOpen] = useState(false);
  const [buddy, setBuddy] = useState(loadBuddy);
  const lang = Object.hasOwn(languages, p.lang) ? p.lang : "en";
  return (
    <>
      <div className="buddyBar">
        <button
          type="button"
          onClick={() => {
            begin(help);
            setOpen(true);
          }}
        >
          {tourSteps[help][lang][0]} →
        </button>
      </div>
      <BuddyLauncher
        buddy={buddy}
        lang={lang}
        label={labels[lang][0]}
        timer={!!db.timer}
        open={() => {
          begin(0);
          setOpen(true);
        }}
      />
      {open && (
        <Tour
          initial={topic}
          buddy={buddy}
          setBuddy={setBuddy}
          Surface={Surface}
          small={small}
          defaultLang={lang}
          today={today}
          exit={() => setOpen(false)}
        />
      )}
    </>
  );
}

const noop = () => {};
function example(today, lang, step) {
  const db = sample(today);
  db.plans = [
    { id: "today-plan", date: today, name: "Physics", time: "17:00" },
  ];
  db.prefs = { lang };
  if (step.page === "Timetable") db.plans[0].date = db.sessions[0].date;
  if (step.page === "Focus" && step.target === ".lab .split") {
    db.timer = {
      mode: "Pomodoro",
      elapsed: 300000,
      start: 0,
      limit: 1500000,
      subject: "Physics",
    };
  }
  const item = {
    entry: {
      subject: "Physics",
      minutes: 45,
      confidence: 4,
      goal: "goal1",
      type: "Revision",
    },
    day: today,
    goal: { name: "JEE Main Revision", hours: 10, subject: "Chemistry" },
  }[step.kind];
  return {
    item,
    ctx: {
      touring: true,
      db,
      p: db.prefs,
      s: stats(db, today),
      page: step.page,
      kind: step.kind,
      t: translate(lang),
      locale: lang === "hi" ? "hi-IN" : "en-IN",
      today,
      demo: true,
      go: noop,
      show: noop,
      pref: noop,
      changeDemo: noop,
      close: noop,
      save: noop,
      remove: noop,
      replace: noop,
      note: noop,
    },
  };
}

function Tour({
  initial,
  buddy,
  setBuddy,
  Surface,
  small,
  defaultLang,
  today,
  exit,
}) {
  const [index, stepTo] = useState(initial);
  const [lang, setLang] = useState(defaultLang);
  const [hidden, setHidden] = useState(document.hidden);
  const root = useRef(null),
    card = useRef(null),
    scene = useRef(null),
    spot = useRef(null),
    next = useRef(null);
  const moving = useMove(card, { stage: index, pad: 10 });
  const step = tourSteps[index],
    last = index === tourSteps.length - 1;
  const [heading, text] = step[lang];
  const [
    bot,
    back,
    forward,
    finish,
    leave,
    jump,
    language,
    run,
    pause,
    speak,
    mute,
  ] = labels[lang];
  const { ctx, item } = useMemo(
    () => example(today, lang, step),
    [today, lang, step],
  );
  const [edit, editing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [customize, replay, muteLabel, listenLabel, error, buddyLabel] =
    controls[lang];
  const suspended = paused || edit || hidden;
  const voice = useNarration(lang, index, heading + ". " + text, suspended);
  const startEdit = () => editing(true);
  const change = (n) => {
    setPaused(false);
    stepTo(Math.max(0, Math.min(n, tourSteps.length - 1)));
  };
  useLayoutEffect(() => {
    const dialog = root.current;
    dialog.showModal();
    next.current.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);
  useLayoutEffect(() => {
    const frame = scene.current,
      box = card.current,
      ring = spot.current;
    const target = frame.querySelector(step.target);
    if (!target) return;
    box.scrollTop = 0;
    const place = () => {
      const w = root.current.clientWidth,
        h = root.current.clientHeight;
      const gap = 14,
        bw = box.offsetWidth,
        bh = box.offsetHeight;
      const landscape = h < 530 && w >= 560;
      const narrow = w < 940 && !landscape;
      frame.style.right = landscape ? bw + 2 * gap + "px" : "0px";
      frame.style.bottom = narrow ? bh + gap * 2 + "px" : "0px";
      const sw = frame.clientWidth;
      const scroll = target.closest(
        "aside, .settings, dialog[open], .tourScroll",
      );
      let r = target.getBoundingClientRect();
      const leftSpace = r.left >= bw + gap * 3,
        rightSpace = sw - r.right >= bw + gap * 3;
      const side = !landscape && !narrow && (leftSpace || rightSpace);
      const stack = !side && !landscape && !narrow;
      // A centered example dialog may have no scroll range. Reserve a real
      // viewport for it above the guide whenever they cannot fit side by side.
      if (stack) frame.style.bottom = bh + gap * 2 + "px";
      const sh = frame.clientHeight,
        centerY = sh / 2;
      const parent = scroll.getBoundingClientRect();
      r = target.getBoundingClientRect();
      const desired = Math.max(
        parent.top + 12,
        Math.min(centerY - r.height / 2, parent.bottom - r.height - 12),
      );
      scroll.scrollTop += r.top - desired;
      r = target.getBoundingClientRect();
      const top = Math.max(5, parent.top, r.top - 5);
      const left = Math.max(5, r.left - 5);
      const bottom = Math.min(sh - 5, parent.bottom, r.bottom + 5);
      const right = Math.min(sw - 5, r.right + 5);
      Object.assign(ring.style, {
        left: left + "px",
        top: top + "px",
        width: Math.max(1, right - left) + "px",
        height: Math.max(1, bottom - top) + "px",
      });
      const clamp = (v, max) => Math.max(gap, Math.min(v, max - gap));
      let x = clamp((left + right - bw) / 2, w - bw),
        y = h - bh - gap;
      if (side) {
        x = rightSpace ? right + gap * 1.5 : left - bw - gap * 1.5;
        y = clamp((top + bottom - bh) / 2, h - bh);
      } else if (landscape) {
        x = w - bw - gap;
        y = (h - bh) / 2;
      }
      Object.assign(box.style, {
        left: Math.round(x) + "px",
        top: Math.round(y) + "px",
      });
      moving.render();
    };
    place();
    const observer = new ResizeObserver(place);
    for (const el of [target, box, root.current]) observer.observe(el);
    window.addEventListener("resize", place);
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) place();
    });
    return () => {
      alive = false;
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [step, lang, small]);
  // Narration and progression share one pause control. Navigation, language
  // changes and the buddy editor must not leave the tour in manual mode.
  useEffect(() => {
    if (suspended || last) return;
    const timed = !voice.enabled || voice.status === "error";
    if (!timed && voice.status !== "ended") return;
    const wait = timed
      ? Math.max(8000, Math.ceil(text.split(/\s+/).length * 460))
      : 750;
    const id = setTimeout(() => {
      if (!document.hidden) stepTo(index + 1);
    }, wait);
    return () => clearTimeout(id);
  }, [suspended, index, lang, text, last, voice.enabled, voice.status]);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <dialog
      ref={root}
      className="tourDialog"
      lang={lang === "hi" ? "hi" : "en"}
      aria-label={bot}
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
      onKeyDown={(e) => {
        if (edit || e.target.tagName === "SELECT") return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          change(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      {edit && (
        <BuddyEditor
          buddy={buddy}
          lang={lang}
          cancel={() => editing(false)}
          save={(next) => {
            setBuddy(next);
            editing(false);
          }}
        />
      )}
      <div className="tourScene" ref={scene} inert aria-hidden="true">
        <div className="tourScroll" key={lang + index}>
          <Context.Provider value={ctx}>
            <Surface item={item} small={small} />
          </Context.Provider>
        </div>
      </div>
      <div className="tourSpot" ref={spot} aria-hidden="true" />
      <div className="tourCard" ref={card} data-stage={index + 1}>
        <button
          className="cardMove"
          type="button"
          aria-label={cardHint(lang)}
          title={cardHint(lang)}
          {...moving.events}
          onClick={moving.cycle}
        >
          <span />
        </button>
        <div className="tourTop">
          <div className="buddyHeader">
            <button
              className="editBuddy"
              {...moving.events}
              type="button"
              title={customize}
              aria-label={customize}
              aria-haspopup="dialog"
              onClick={startEdit}
            >
              <Avatar
                buddy={buddy}
                reading
                talking={voice.status === "playing"}
                emotion={paused ? "sleep" : last ? "celebrate" : ""}
              />
              <span>
                <b dir="auto">{buddyName(buddy, lang)}</b>
                <small>
                  {buddyLabel} <Pencil />
                </small>
              </span>
            </button>
          </div>
          <div className="tourPicker">
            <select
              aria-label={language}
              value={lang}
              onChange={(e) => {
                setPaused(false);
                setLang(e.target.value);
              }}
            >
              {Object.entries(languages).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <ChevronDown />
          </div>
          <Btn icon={X} label={leave} onClick={exit} />
        </div>
        <div className="tourCopy" aria-live="polite" aria-atomic="true">
          <h2>{heading}</h2>
          <p>{text}</p>
        </div>
        {voice.status === "error" && (
          <small role="status" className="error">
            {error}
          </small>
        )}
        <div className="tourMeta" data-audio={voice.status}>
          <div className="tourIndex">
            <b>
              {index + 1} / {tourSteps.length}
            </b>
            <ChevronDown />
            <select
              value={index}
              aria-label={jump}
              onChange={(e) => change(+e.target.value)}
            >
              {tourSteps.map((s, i) => (
                <option value={i} key={i}>
                  {i + 1}. {s[lang][0]}
                </option>
              ))}
            </select>
          </div>
          <Btn
            className="tourReplay"
            icon={RotateCcw}
            label={replay}
            onClick={() => {
              setPaused(false);
              voice.replay();
            }}
          />
          <Btn
            className="tourSpeak"
            icon={voice.enabled && !paused ? Volume2 : VolumeX}
            label={voice.enabled && !paused ? mute : speak}
            onClick={() => {
              if (paused) {
                setPaused(false);
                voice.replay();
              } else voice.toggle();
            }}
          >
            {voice.enabled && !paused ? muteLabel : listenLabel}
          </Btn>
          {(!last || (voice.enabled && voice.status !== "ended")) && (
            <Btn
              className="tourPlay"
              icon={paused ? Play : Pause}
              onClick={() => setPaused(!paused)}
            >
              {paused ? run : pause}
            </Btn>
          )}
        </div>
        <progress max={tourSteps.length} value={index + 1} aria-label={bot} />
        <div className="tourButtons">
          <Btn
            icon={ChevronLeft}
            disabled={index === 0}
            onClick={() => change(index - 1)}
          >
            {back}
          </Btn>
          <button
            type="button"
            className="primary"
            ref={next}
            onClick={() => (last ? exit() : change(index + 1))}
          >
            {last ? finish : forward}
            {last ? <Check /> : <ChevronRight />}
          </button>
        </div>
      </div>
    </dialog>
  );
}
