import { LivingSky } from "./LivingSky";
import React, { useState } from "react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  ChartColumn,
  ChartColumnIncreasing,
  CalendarCheck,
  Clock3,
  Flag,
  Hourglass,
  History as Journey,
  Goal,
  Network,
  Plus,
  ChevronRight,
  BookOpen,
  Folder,
  Target,
  Timer,
  ShieldCheck,
  FlaskConical,
} from "lucide-react";
import {
  Panel,
  Btn,
  Weekly,
  Subjects,
  Alerts,
  Weak,
  Row,
  useApp,
} from "./core";
import { Calendar, GoalRow, Countdown, PlanRow, state } from "./goals";
import { Lab } from "./time";
import { Clock } from "./TimeView";
import {
  iso,
  date,
  shift,
  pad,
  sum,
  fmt,
  avg,
  filter,
  decimal,
  group,
  goalMinutes,
} from "./model";
export const order = [
  "Study analytics",
  "Subject snapshot",
  "History & journey",
  "Weakest subject",
  "Confidence trend",
];
export function Tree({ mini = false }) {
  let { s, db, t, show, go, locale, today } = useApp(),
    [sort, set] = useState("Date");
  const goal = (x) => db.goals.find((g) => x.goal === g.id)?.name;
  const by = {
    Date: [
      (x) => x.date.slice(0, 4),
      (x) => date(x.date).toLocaleDateString(locale, { month: "long" }),
      (x) => x.date,
    ],
    Subject: [(x) => x.subject, (x) => x.chapter, (x) => x.topic],
    Goal: [goal, (x) => x.milestone, (x) => x.date],
    Activity: [(x) => t(x.type || "Study")],
  };
  function nodes(a, i) {
    if (i >= by[sort].length)
      return a.map((x) =>
        mini ? (
          <Btn key={x.id} onClick={() => show("entry", x)}>
            {x.subject} · {fmt(x.minutes)}
          </Btn>
        ) : (
          <Row key={x.id} x={x} />
        ),
      );
    return group(a, by[sort][i]).map(([name, rows], j) => (
      <details key={name} open={mini && j === 0}>
        <summary>
          <Folder /> {name || t("None")} <small>{fmt(sum(rows))}</small>
        </summary>
        {nodes(rows, i + 1)}
      </details>
    ));
  }
  return (
    <Panel
      title="Academic tree"
      cls="tree"
      icon={Network}
      extra={
        mini ? (
          <Btn
            icon={ChevronRight}
            label={t("Academic tree")}
            onClick={() => go("Tree")}
          />
        ) : (
          <select value={sort} onChange={(e) => set(e.target.value)}>
            {Object.keys(by).map((k) => (
              <option value={k} key={k}>
                {t(k)}
              </option>
            ))}
          </select>
        )
      }
    >
      {s.all.length ? (
        nodes(mini ? s.all.slice(0, 6) : s.all, 0)
      ) : (
        <>
          <p>{t("Your study history, grouped by date or subject.")}</p>
          <Btn className="outline" icon={Plus} onClick={() => show("entry")}>
            {t("Log study")}
          </Btn>
        </>
      )}
      {!mini && (
        <>
          <h3>{t("Goals")}</h3>
          {db.goals.map((g) => (
            <GoalRow key={g.id} g={g} />
          ))}
          <h3>{t("Planned")}</h3>
          {db.plans.map((x) => (
            <PlanRow key={x.id} x={x} />
          ))}
        </>
      )}
    </Panel>
  );
}
function Chart({ confidence = false }) {
  const { today, s, t, locale } = useApp(),
    [period, set] = useState("Week");
  const count = period === "Week" ? 7 : period === "Month" ? 30 : 12;
  const series = Array.from({ length: count }, (_, i) => {
    let k = i - count + 1,
      d = date(today);
    if (period === "Year") {
      d.setDate(1);
      d.setMonth(d.getMonth() + k);
    } else d = date(shift(today, k));
    let key = iso(d).slice(0, period === "Year" ? 7 : 10),
      rows = s.all.filter((x) => x.date.startsWith(key));
    return {
      rows,
      label:
        period === "Month"
          ? d.getDate()
          : d.toLocaleDateString(
              locale,
              period === "Week" ? { weekday: "short" } : { month: "short" },
            ),
      value: confidence ? avg(rows) : sum(rows),
      key,
    };
  });
  const max = confidence ? 5 : Math.max(1, ...series.map((x) => x.value)),
    rows = series.flatMap((x) => x.rows);
  return (
    <Panel
      title={confidence ? "Confidence trend" : "Study analytics"}
      icon={confidence ? ChartNoAxesCombined : ChartColumn}
      cls="chart"
    >
      {!confidence && (
        <>
          <div className="segment">
            {["Week", "Month", "Year"].map((k) => (
              <Btn key={k} aria-pressed={period === k} onClick={() => set(k)}>
                {t(k)}
              </Btn>
            ))}
          </div>
          <div className="split">
            <b>{fmt(sum(rows))}</b>
            <b>{rows.length ? decimal(avg(rows)) + "/5" : "–"}</b>
          </div>
        </>
      )}
      {!rows.length ? (
        <p>
          {t(
            confidence
              ? "Daily confidence appears after you log study."
              : "Your daily study time will appear here.",
          )}
        </p>
      ) : (
        <div className="bars">
          {series.map((x) => (
            <div
              role="img"
              aria-label={
                x.key +
                " · " +
                (confidence ? decimal(x.value) + "/5" : fmt(x.value))
              }
              key={x.key}
              title={
                x.key +
                " · " +
                (confidence ? decimal(x.value) + "/5" : fmt(x.value))
              }
            >
              <i
                style={{
                  height: x.value
                    ? Math.max(3, Math.round((100 * x.value) / max)) + "%"
                    : 0,
                }}
              />
              <small>{count < 8 ? x.label : ""}</small>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
function Recent() {
  const { t, s, locale, go } = useApp();
  return (
    <Panel
      title="History & journey"
      icon={Journey}
      extra={
        <Btn
          label={t("History")}
          icon={ChevronRight}
          onClick={() => go("History")}
        />
      }
    >
      {!s.all.length ? (
        <p>{t("No sessions yet. Log your first study session.")}</p>
      ) : (
        group(s.all, (x) => x.date)
          .slice(0, 3)
          .map(([k, r]) => (
            <div className="recent" key={k}>
              <b>
                {date(k).toLocaleDateString(locale, {
                  day: "numeric",
                  month: "short",
                })}{" "}
                · {fmt(sum(r))}
              </b>
              <small>{r.map((x) => x.subject).join(" · ")}</small>
            </div>
          ))
      )}
    </Panel>
  );
}
import { Next, Daily } from "./planner";
export function Analysis() {
  return (
    <div className="studyGrid">
      <Chart />
      <Chart confidence />
      <Subjects />
      <Weak />
      <Recent />
      <Weekly />
    </div>
  );
}
export function Home({ classic = false }) {
  const { db, t, s, show, go, today, locale, p, demo, changeDemo, kind } =
    useApp();
  let goals = db.goals
      .filter((g) => !g.archived)
      .sort((a, b) => a.end.localeCompare(b.end)),
    g =
      goals.find((g) => ["Active", "Upcoming"].includes(state(db, g, today))) ||
      goals[0];
  let h = new Date().getHours(),
    week = Math.ceil(
      (Math.round(
        (date(today) - new Date(date(today).getFullYear(), 0, 1, 12)) /
          86400000,
      ) +
        1 +
        ((new Date(date(today).getFullYear(), 0, 1).getDay() + 6) % 7)) /
        7,
    );
  const modules = [
    <Chart />,
    <Subjects />,
    <Recent />,
    <Weak />,
    <Chart confidence />,
  ];
  const countdown = (
    <Panel title="Goal countdown" icon={Hourglass} cls="goalclock">
      {g ? (
        <button onClick={() => show("detail", g)}>
          <b>{g.name}</b>
          <Countdown g={g} />
        </button>
      ) : (
        <>
          <small>{t("Set a date to work towards.")}</small>
          <Btn className="text" icon={Plus} onClick={() => show("goal")}>
            {t("New goal")}
          </Btn>
        </>
      )}
    </Panel>
  );
  const { touring } = useApp();
  if (!classic && !touring)
    return (
      <div className="todayView">
        <div className="welcomeLine split">
          <h1>
            {t(
              h < 12
                ? "Good morning,"
                : h < 17
                  ? "Good afternoon,"
                  : "Good evening,",
            )}{" "}
            {p.name ? p.name + "!" : t("Last Bencher!")}
          </h1>
          <div className="actions">
            <Btn className="primary" icon={Plus} onClick={() => show("entry")}>
              {t("Log study")}
            </Btn>
            <Btn className="outline" onClick={changeDemo}>
              {t(demo ? "Exit demo" : "Explore demo")}
            </Btn>
          </div>
        </div>
        <div className="startGrid">
          <div className="vista">
            {p.atmos !== "Off" && <LivingSky mode={p.atmos} />}
            <Next brief />
          </div>
          <Daily brief />
        </div>
        <div className="overview todayStats">
          <Clock />
          {countdown}
          <Weekly />
        </div>
        <div className="studyGrid">
          <div className="stack">
            <Alerts compact />
            <Lab mini />
            {s.all.length > 0 && <Weak />}
          </div>
          <div className="stack">
            <Recent />
            <div className="actions shortcuts">
              {["Habit tracker", "Study room", "Journey", "Day dial"].map(
                (k) => (
                  <Btn key={k} className="outline" onClick={() => go(k)}>
                    {t(k)}
                  </Btn>
                ),
              )}
              <Btn onClick={() => show("profile")}>{t("Study profile")}</Btn>
            </div>
            {s.all.length > 0 && <Subjects />}
          </div>
        </div>
      </div>
    );
  return (
    <>
      <div
        className={
          "overview" +
          (!classic && !db.target && !db.sessions.length && !db.goals.length
            ? " newcomer"
            : "")
        }
      >
        <div className="hero">
          <div className="greeting">
            <h2>
              {t(
                h < 12
                  ? "Good morning,"
                  : h < 17
                    ? "Good afternoon,"
                    : "Good evening,",
              )}
            </h2>
            <h1>{p.name ? p.name + "!" : t("Last Bencher!")}</h1>
            {p.atmos !== "Off" && <LivingSky mode={p.atmos} />}
            <div className="tools">
              <Btn
                className="primary"
                icon={Plus}
                onClick={() => show("entry")}
              >
                {t("Log study")}
              </Btn>
              <Btn className="outline" onClick={changeDemo}>
                {t(demo ? "Exit demo" : "Explore demo")}
              </Btn>
            </div>
          </div>
        </div>
        <Clock />
        <div className="metrics">
          <Lab mini />
          {countdown}
          <Weekly />
          <Panel title="Confidence" icon={ChartColumnIncreasing} cls="conf">
            <b>
              <strong>{s.all.length ? decimal(s.confidence) : "–"}</strong> / 5
            </b>
            <small>
              {t("All-time average")} · {s.all.length}{" "}
              {t(s.all.length === 1 ? "session" : "sessions")}
            </small>
          </Panel>
        </div>
      </div>
      {!classic ? (
        <>
          <div className="studyGrid">
            <Next />
            <Daily />
            <Alerts compact />
            {s.all.length ? (
              <div className="stack">
                <Subjects />
                <Weak />
              </div>
            ) : (
              <Panel title="Study history" icon={Journey}>
                <p>{t("No sessions yet. Log your first study session.")}</p>
                <div className="actions">
                  <Btn className="outline" onClick={() => go("Focus")}>
                    {t("Study Lab")}
                  </Btn>
                  <Btn onClick={() => show("profile")}>
                    {t("Study profile")}
                  </Btn>
                </div>
              </Panel>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={"centergrid " + (p.big ? "big" : "")}>
            <Calendar home />
            <div className="mid">
              <Panel
                title="Goal threads"
                icon={Network}
                extra={
                  <Btn
                    icon={Plus}
                    label={t("New goal")}
                    onClick={() => show("goal")}
                  />
                }
                cls="threadsPanel"
              >
                {goals.length ? (
                  goals.slice(0, 3).map((g) => <GoalRow g={g} key={g.id} />)
                ) : (
                  <>
                    <p>
                      {t("Connect study sessions to an exam or a chapter.")}
                    </p>
                    <Btn
                      icon={Flag}
                      className="outline"
                      onClick={() => show("goal")}
                    >
                      {t("New goal")}
                    </Btn>
                  </>
                )}
              </Panel>
              <Tree mini />
              <Alerts compact />
            </div>
            <div className="right">
              {!kind && <Lab />}
              <Panel title="Today’s study" icon={CalendarCheck} cls="today">
                <strong>{fmt(s.todayMinutes)}</strong>
                <small>
                  {s.week.filter((x) => x.date === today).length}{" "}
                  {t(
                    s.week.filter((x) => x.date === today).length === 1
                      ? "session"
                      : "sessions",
                  )}
                </small>
              </Panel>
            </div>
          </div>
          <div className="lower">
            {(p.order || order).map((k) =>
              order.includes(k) && !p["hide" + k] ? (
                <div className={p["large" + k] ? "wide" : ""} key={k}>
                  {p["fold" + k] ? (
                    <Btn
                      className="outline"
                      icon={Plus}
                      onClick={() => go("Workspace")}
                    >
                      {t(k)}
                    </Btn>
                  ) : (
                    modules[order.indexOf(k)]
                  )}
                </div>
              ) : null,
            )}
          </div>
        </>
      )}
      <footer>
        <b>LB. &nbsp; LAST BENCH</b>
        <span>
          <ShieldCheck />
          {t("Saved in this browser")}
        </span>
        <b>MAKE TIME YOURS.</b>
      </footer>
    </>
  );
}
