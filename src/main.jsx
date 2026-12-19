import { TimeView } from "./TimeView";
import { LocalSky } from "./LocalSky";
import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Plus,
  History as Journey,
  Target,
  Menu,
  CalendarDays,
  Bell,
  LayoutGrid,
  Settings as Gear,
  Search,
  SunMoon,
  BookOpen,
  Clock3,
  Timer,
  PanelLeftClose,
  PanelLeftOpen,
  CalendarCheck,
  Flag,
  CalendarPlus,
  LockKeyhole,
  X,
  Play,
  AlarmClock,
} from "lucide-react";
import {
  Context,
  useApp,
  Btn,
  Entry,
  WeeklyForm,
  Weekly,
  Alerts,
  Weak,
  Subjects,
  History,
  Dialog,
} from "./core";
import { stats, iso, key, fresh, readStore, date } from "./model";
import { Home, Tree } from "./home";
import { Goals, GoalForm, GoalRow, Calendar, Day, PlanForm } from "./goals";
import { Lab, TimerSetup, Reminders, Alarms } from "./time";
import { Settings, Workspace, Language } from "./settings";
import { sample } from "./demo";
import { translate } from "./i18n";
import { accentFor } from "./palette";
import "./style.css";
import "./layout.css";
import { TourBot } from "./tour";
import "./tour.css";
import { Profile, Builder, Daily } from "./planner";
import {
  Syllabus,
  Mistakes,
  AcademicForm,
  Tests,
  Revision,
  Recall,
} from "./academic";
import { problems } from "./duration";
import { Review } from "./insights";
import { Analysis } from "./home";
import "./study.css";
import "./panorama.css";
import { Tracker, HabitForm } from "./Tracker";
import { JourneyMap, StudyRoom, DayDial } from "./Scenes";
import { LivingSky } from "./LivingSky";
import "./update.css";
const sections = {
  Calendar: ["Calendar", "Timetable", "Day dial", "Alarms"],
  Syllabus: ["Syllabus", "Journey", "Tree", "Mistake notebook"],
  Focus: ["Focus", "Study room", "History"],
  Progress: [
    "Progress",
    "Habit tracker",
    "Tests",
    "History",
    "Weekly review",
    "Dashboard",
  ],
  Workspace: ["Workspace", "Dashboard"],
};
const title = (n) =>
  ({ Home: "Today", Calendar: "Planner", Tree: "Academic tree" })[n] || n;
const nav = {
  Home: House,
  Calendar: CalendarDays,
  Syllabus: BookOpen,
  Goals: Target,
  Focus: Timer,
  Revision: Journey,
  Progress: LayoutGrid,
  Settings: Gear,
  New: Plus,
};
const storage = (demo) => key + (demo ? ".demo" : "");
let damaged = false,
  rawCurrent = null;
function load(demo) {
  damaged = false;
  try {
    let raw = localStorage.getItem(storage(demo));
    rawCurrent = raw;
    return raw ? readStore(raw, true) : demo ? sample() : fresh();
  } catch {
    damaged = true;
    return fresh();
  }
}
function App() {
  const [demo, setDemo] = useState(() => {
    try {
      return localStorage.getItem(key + ".mode") === "demo";
    } catch {
      return false;
    }
  });
  const [db, update] = useState(() => load(demo)),
    [page, setPage] = useState("Home"),
    [modal, set] = useState({}),
    [toast, notify] = useState(null),
    [today, day] = useState(iso),
    [, tick] = useState(() => Math.floor(Date.now() / 60000)),
    timeout = useRef(),
    [expanded, expand] = useState(false),
    [search, find] = useState(false),
    [small, resize] = useState(window.innerWidth <= 1050),
    [sys, system] = useState(matchMedia("(prefers-color-scheme:dark)").matches);
  const p = db.prefs,
    t = translate(p.lang),
    locale = p.lang === "hi" ? "hi-IN" : "en-IN",
    dark = p.theme === "Dark" || (p.theme === "System" && sys);
  const issues = React.useMemo(
    () => problems(db.sessions),
    [db.sessions, today],
  );
  const s = React.useMemo(
      () => stats(db, today),
      [db.sessions, db.target, today],
    ),
    show = (kind, item) => {
      expand(false);
      if (kind === "start" && db.timer) return go("Focus");
      set({ kind, item });
    },
    close = () => set({});
  function go(v) {
    close();
    expand(false);
    setPage(v);
    find(false);
    window.scrollTo(0, 0);
    document.querySelector("main")?.scrollTo(0, 0);
  }
  function note(msg, undo) {
    clearTimeout(timeout.current);
    notify({ msg, undo });
    timeout.current = setTimeout(() => notify(null), 5500);
  }
  function save(next, msg, undo, restore = false) {
    try {
      const k = storage(demo),
        was = localStorage.getItem(k);
      if (damaged && !restore) throw Error();
      if (was !== rawCurrent) {
        syncNow();
        alert(t("Data changed. Preview again."));
        return false;
      }
      next = { ...next, demo, savedAt: Date.now() };
      const raw = JSON.stringify(next);
      readStore(raw, true);
      if (was && !damaged && !restore && JSON.parse(was).version === 1)
        try {
          localStorage.setItem(k + ".v1", was);
        } catch {}
      if (was && !damaged)
        try {
          localStorage.setItem(k + ".previous", was);
        } catch {}
      if (was && damaged && restore)
        try {
          localStorage.setItem(k + ".unreadable", was);
        } catch {}
      try {
        localStorage.setItem(k, raw);
      } catch (err) {
        localStorage.removeItem(k + ".previous");
        localStorage.setItem(k, raw);
      }
      damaged = false;
      rawCurrent = raw;
      update(next);
      if (msg) note(msg, undo ? db : null);
      else notify(null);
      return true;
    } catch {
      alert(t("Could not save. Check browser storage."));
      return false;
    }
  }
  function syncNow() {
    notify(null);
    close();
    update(load(demo));
  }
  function remove(k, x) {
    if (confirm(t("Delete this record?")))
      return save(
        {
          ...db,
          [k]: db[k].filter((y) => y.id !== x.id),
          ...(k === "sessions"
            ? {
                revisions: db.revisions.filter(
                  (r) => r.source !== x.id || r.rating,
                ),
              }
            : {}),
          ...(k === "mistakes"
            ? { revisions: db.revisions.filter((r) => r.mistakeId !== x.id) }
            : {}),
        },
        "Deleted",
        { k, x },
      );
  }
  function replace(next) {
    if (db.timer && !confirm(t("Discard this timer?"))) return;
    if (save(next, "Saved", null, true)) {
      notify(null);
      go("Home");
    }
  }
  function pref(v) {
    save({ ...db, prefs: { ...p, ...v } });
  }
  function changeDemo() {
    if (db.timer) return alert(t("Finish your timer first."));
    try {
      let next = load(!demo);
      if (!damaged && localStorage.getItem(storage(!demo)) === null)
        localStorage.setItem(storage(!demo), JSON.stringify(next));
      rawCurrent = localStorage.getItem(storage(!demo));
      localStorage.setItem(key + ".mode", demo ? "" : "demo");
      setDemo(!demo);
      update(next);
      notify(null);
      go("Home");
    } catch {
      alert(t("Could not save. Check browser storage."));
    }
  }
  useEffect(() => {
    function refresh() {
      day(iso());
      tick(Math.floor(Date.now() / 60000));
    }
    document.addEventListener("visibilitychange", refresh);
    let id = setInterval(refresh, 10000),
      mq = matchMedia("(prefers-color-scheme:dark)"),
      listen = (e) => system(e.matches),
      screen = () => {
        resize(innerWidth <= 1050);
        if (innerWidth > 1050) expand(false);
      };
    const shortcut = (e) => {
      if (document.querySelector(".tourDialog[open]")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog")) show("new");
      }
      if (e.key === "Escape") {
        expand(false);
        if (!document.querySelector("dialog")) close();
      }
    };
    const sync = (e) => {
      if (e.key === storage(demo) || e.key === null) {
        syncNow();
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener("resize", screen);
    window.addEventListener("keydown", shortcut);
    mq.addEventListener("change", listen);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("storage", sync);
      window.removeEventListener("resize", screen);
      window.removeEventListener("keydown", shortcut);
      mq.removeEventListener("change", listen);
    };
  }, [demo]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.className = [
      dark ? "dark" : "",
      p.mono === true ? "mono" : "",
      p.still ? "still" : "",
      p.collapsed ? "thin" : "",
      p.density || "normal",
    ].join(" ");
    root.style.fontSize = ({ "A−": 13, "A+": 16 }[p.size] || 14) + "px";
    root.style.setProperty("--accent", accentFor(p, dark));
  }, [p, sys]);
  const ctx = {
    dark,
    kind: modal.kind,
    issues,
    db,
    s,
    t,
    today,
    locale,
    show,
    close,
    save,
    go,
    remove,
    note,
    page,
    p,
    pref,
    demo,
    changeDemo,
    replace,
  };
  const collapse = () =>
    small ? expand(!expanded) : pref({ collapsed: !p.collapsed });
  return (
    <Context.Provider value={ctx}>
      <LocalSky>
        <Surface
          item={modal.item}
          expanded={expanded}
          small={small}
          collapse={collapse}
          expand={expand}
          find={find}
          search={search}
        />
        {!modal.kind &&
          !expanded &&
          !p.hideBot &&
          !db.timer &&
          page !== "Focus" &&
          page !== "Study room" && <TourBot Surface={Surface} small={small} />}
        <Reminders key={String(demo)} />
        {toast && (
          <div className="toast" role="status">
            {t(toast.msg)}
            {toast.undo && (
              <Btn
                onClick={() => {
                  const prev = toast.undo;
                  if (
                    [...problems(prev.sessions).keys()].some(
                      (d) => !issues.has(d),
                    )
                  )
                    return alert(
                      t("Total study exceeds the time available on this date."),
                    );
                  save(prev, "Restored");
                }}
              >
                {t("Undo")}
              </Btn>
            )}
          </div>
        )}
      </LocalSky>
    </Context.Provider>
  );
}

// Reuse the actual screens in the read-only tour. Only App owns persistent state.
function Surface({ item, expanded, small, collapse, expand, find, search }) {
  const {
    dark,
    kind,
    db,
    t,
    today,
    locale,
    show,
    close,
    go,
    page,
    p,
    pref,
    demo,
    changeDemo,
    touring,
  } = useApp();
  const { issues } = useApp();
  const settings = kind === "settings";
  const section =
    page === "Dashboard"
      ? "Progress"
      : page === "History"
        ? "Progress"
        : Object.keys(sections).find((k) => sections[k].includes(page)) || page;
  const classic =
    page === "Dashboard" || (page === "Home" && p.classic && !touring);

  const week = Math.ceil(
    ((Date.UTC(
      date(today).getFullYear(),
      date(today).getMonth(),
      date(today).getDate(),
    ) -
      Date.UTC(date(today).getFullYear(), 0, 1)) /
      86400000 +
      1 +
      ((new Date(date(today).getFullYear(), 0, 1).getDay() + 6) % 7)) /
      7,
  );
  return (
    <div
      className={
        "shell " +
        (!touring &&
        !p.hideBot &&
        !db.timer &&
        page !== "Focus" &&
        page !== "Study room"
          ? "reserved "
          : "") +
        (settings ? "withSettings " : "") +
        (expanded ? "opened" : "")
      }
    >
      {expanded && (
        <button
          className="scrim"
          onClick={() => expand(false)}
          aria-label={t("Close")}
        />
      )}
      <aside>
        <div className="brand">
          <b>
            LAST
            <br />
            BENCH<sup>®</sup>
          </b>
          <p>{t("The Academic Operating System for Students.")}</p>
          <small>v2.1.1 &nbsp; / &nbsp; Browser OS</small>
        </div>
        <Btn
          className="collapse"
          icon={
            small
              ? expanded
                ? X
                : Menu
              : p.collapsed
                ? PanelLeftOpen
                : PanelLeftClose
          }
          label={t("Toggle navigation")}
          aria-expanded={small ? expanded : !p.collapsed}
          onClick={collapse}
        />
        <nav>
          {Object.entries(nav).map(([n, I]) => (
            <Btn
              key={n}
              data-nav={n}
              icon={I}
              label={t(title(n))}
              aria-current={
                (section === n && !settings) || (settings && n === "Settings")
                  ? "page"
                  : undefined
              }
              onClick={() =>
                n === "New"
                  ? show("new")
                  : n === "Settings"
                    ? show("settings")
                    : go(n)
              }
            >
              <span>{t(title(n))}</span>
            </Btn>
          ))}
        </nav>
        <div className="sideBottom">
          <img src="./bench.webp" alt="" />
          <Btn
            icon={Timer}
            label={t("Study mode")}
            onClick={() => show("focus")}
          >
            <span>{t("Study mode")}</span>
            <Play />
          </Btn>
        </div>
      </aside>
      <main>
        {!touring && damaged && (
          <div className="alert">
            {t(
              "Storage could not be read. Export the original file or reset to continue.",
            )}
            <Btn
              onClick={() => {
                let a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([localStorage.getItem(storage(demo))]),
                );
                a.download = "recovery.json";
                a.click();
              }}
            >
              JSON
            </Btn>
          </div>
        )}
        {demo && page !== "Home" && (
          <div className="demo">
            {t("Demo · fictional records")}
            <Btn onClick={changeDemo}>{t("Exit demo")}</Btn>
          </div>
        )}
        <header>
          <b>
            <CalendarCheck />
            {date(today).toLocaleDateString(locale, {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
            <span>
              {demo ? t("Demo · fictional records") : t("Week") + " " + week}
            </span>
          </b>
          <div className="mobileLogo">
            LAST BENCH<sup>®</sup>
            {demo && page === "Home" && <small>Demo</small>}
          </div>
          <div className="tools">
            <Btn
              icon={Search}
              label={t("Search")}
              onClick={() => {
                go("History");
                find(true);
              }}
            />
            <Btn className="outline quick" onClick={() => show("new")}>
              {t("Quick add")} <kbd>Ctrl + K</kbd>
            </Btn>
            <Btn
              className="notify"
              icon={Bell}
              label={t("Smart alerts")}
              onClick={() => show("alerts")}
            />
            <Language compact />
            <Btn
              icon={SunMoon}
              className="outline"
              label={t("Theme")}
              onClick={() => pref({ theme: dark ? "Light" : "Dark" })}
            />
            <Btn
              icon={Gear}
              label={t("Settings")}
              className={settings ? "on" : ""}
              onClick={() => (settings ? close() : show("settings"))}
            />
          </div>
        </header>
        {issues?.size > 0 && (
          <div className="hint" role="alert">
            {t("Check historical study time.")} {[...issues.keys()].join(", ")}{" "}
            <Btn onClick={() => go("History")}>{t("History")}</Btn>
          </div>
        )}
        {page === "Home" ? (
          <Home classic={classic} />
        ) : (
          <div className="page">
            {section === "Progress" && p.atmos !== "Off" ? (
              <div className="progressSky">
                <LivingSky mode={p.atmos} />
                <h1>{t(title(section))}</h1>
              </div>
            ) : (
              <h1>{t(title(section))}</h1>
            )}
            {sections[section] && (
              <div className="actions tabs">
                {sections[section].map((n) => (
                  <Btn key={n} aria-pressed={page === n} onClick={() => go(n)}>
                    {t(n === "Tree" ? "Academic tree" : n)}
                  </Btn>
                ))}
              </div>
            )}
            {page === "Habit tracker" ? (
              <Tracker key={String(demo)} />
            ) : page === "Journey" ? (
              <JourneyMap />
            ) : page === "Study room" ? (
              <StudyRoom />
            ) : page === "Day dial" ? (
              <DayDial />
            ) : page === "Timetable" ? (
              <Daily all />
            ) : page === "Syllabus" ? (
              <Syllabus />
            ) : page === "Revision" ? (
              <Revision />
            ) : page === "Mistake notebook" ? (
              <Mistakes />
            ) : page === "Tests" ? (
              <Tests />
            ) : page === "Progress" ? (
              <Analysis />
            ) : page === "Weekly review" ? (
              <Review />
            ) : page === "Focus" ? (
              <>
                {!kind && <Lab />}
                <History />
              </>
            ) : page === "Dashboard" ? (
              <Home classic />
            ) : page === "History" ? (
              <History key={String(search)} search={search} />
            ) : page === "Tree" ? (
              <Tree />
            ) : page === "Goals" ? (
              <Goals />
            ) : page === "Calendar" ? (
              <Calendar />
            ) : page === "Alarms" ? (
              <Alarms />
            ) : (
              <Workspace />
            )}
          </div>
        )}
      </main>
      {settings && (
        <>
          <button
            className="scrim settingsBack"
            aria-label={t("Close")}
            onClick={close}
          />
          <Settings />
        </>
      )}
      {kind === "habit" && <HabitForm item={item} />}
      {kind === "entry" && <Entry item={item} timer={!!item?.fromTimer} />}
      {kind === "weekly" && <WeeklyForm />}
      {kind === "new" && (
        <Dialog title="Quick add">
          <div className="create">
            {[
              ["entry", "Log study", BookOpen],
              ["plan", "Plan study", CalendarPlus],
              ["goal", "New goal", Flag],
              ["weekly", "Weekly target", Target],
              ["focus", "Focus session", Timer],
              ["habit", "Add habit", CalendarCheck],
            ].map(([k, v, I]) => (
              <Btn key={k} icon={I} onClick={() => show(k)}>
                {t(v)}
              </Btn>
            ))}
          </div>
        </Dialog>
      )}
      {kind === "goal" && <GoalForm item={item} />}
      {kind === "detail" && <GoalRow g={item} detail />}
      {kind === "plan" && <PlanForm item={item} />}
      {kind === "day" && (
        <Dialog title={item}>
          <Day day={item} />
        </Dialog>
      )}
      {kind === "alerts" && (
        <Dialog title="Notifications">
          <Alerts />
        </Dialog>
      )}
      {kind === "start" && <TimerSetup item={item} />}
      {kind === "profile" && <Profile />}
      {["build", "recover"].includes(kind) && (
        <Builder recover={kind === "recover"} />
      )}
      {["syllabus", "tests", "mistakes", "revisions"].includes(kind) && (
        <AcademicForm k={kind} item={item} />
      )}
      {["recall", "skip"].includes(kind) && (
        <Recall item={item} skip={kind === "skip"} />
      )}
      {kind === "timeView" && (
        <TimeView item={item}>
          <Lab stage />
        </TimeView>
      )}
      {kind === "focus" && (
        <Dialog title="Study mode">
          <Lab />
        </Dialog>
      )}
      {!touring &&
        !kind &&
        page !== "Focus" &&
        page !== "Study room" &&
        !classic &&
        !!db.timer && <Lab floating />}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
