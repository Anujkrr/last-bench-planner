import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  BookOpen,
  RotateCcw,
  Pencil,
  Target,
  Check,
  Plus,
  Ellipsis,
  Flame,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
} from "lucide-react";
import { Btn, Dialog, useApp } from "./core";
import { date, shift, uid, fmt } from "./model";
import { colors, monday, toggleDay, streak, totals, yearGrid } from "./habits";
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const icons = [BookOpen, RotateCcw, Pencil, Target, Grid2X2];
const titleOf = (h, t) => (h.id?.startsWith("routine-") ? t(h.name) : h.name);
export function HabitForm({ item }) {
  const { db, t, save, close, remove } = useApp();
  const [h, set] = useState(
    item || {
      name: "",
      period: "day",
      goal: 1,
      color: db.habits.length % colors.length,
      dates: [],
    },
  );
  const patch = (x) => set({ ...h, ...x });
  const duplicate = db.habits.some(
    (v) =>
      v.id !== h.id &&
      (v.name.toLowerCase() === h.name.trim().toLowerCase() ||
        titleOf(v, t).trim().toLowerCase() ===
          titleOf(h, t).trim().toLowerCase()),
  );
  function submit(e) {
    e.preventDefault();
    if (!h.name.trim() || duplicate) return;
    const next = { ...h, name: h.name.trim(), id: h.id || uid() };
    const habits = item
      ? db.habits.map((v) => (v.id === h.id ? next : v))
      : [...db.habits, next];
    if (save({ ...db, habits }, "Saved", true)) close();
  }
  return (
    <Dialog title={item ? "Edit habit" : "Add habit"}>
      <form onSubmit={submit} className="habitForm">
        <label>
          {t("Habit name")}
          <input
            autoFocus
            required
            maxLength={48}
            value={h.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        {duplicate && (
          <small className="error" role="alert">
            {t("This habit already exists.")}
          </small>
        )}
        <label>
          {t("Frequency")}
          <select
            value={h.period}
            onChange={(e) =>
              patch({
                period: e.target.value,
                goal: e.target.value === "day" ? 1 : 3,
              })
            }
          >
            <option value="day">{t("Daily")}</option>
            <option value="week">{t("Weekly")}</option>
          </select>
        </label>
        {h.period === "week" && (
          <label>
            {t("Days per week")} · {t("Mon")} – {t("Sun")}
            <select
              value={h.goal}
              onChange={(e) => patch({ goal: +e.target.value })}
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        <div className="actions">
          {colors.map((c, i) => (
            <Btn
              key={c}
              className="swatchHabit"
              style={{ background: c, color: "#142424" }}
              aria-pressed={h.color === i}
              label={t(["Mint", "Lilac", "Amber", "Sky", "Rose"][i])}
              onClick={() => patch({ color: i })}
            >
              {h.color === i && <Check />}
            </Btn>
          ))}
        </div>
        <div className="split">
          {item && (
            <Btn
              icon={Trash2}
              onClick={() => remove("habits", item) && close()}
            >
              {t("Delete")}
            </Btn>
          )}
          <button
            className="primary"
            type="submit"
            disabled={!h.name.trim() || duplicate}
          >
            {t("Save")}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function Card({ h, offset }) {
  const { db, show, save, t, today, locale } = useApp();
  const dates = new Set(h.dates),
    done = dates.has(today),
    weekly = h.period === "week",
    stats = streak(h, today),
    Icon = icons[h.color],
    name = titleOf(h, t);
  const start = shift(monday(today), offset - 28);
  function toggle(d) {
    save(
      {
        ...db,
        habits: db.habits.map((x) =>
          x.id === h.id ? toggleDay(x, d, today) : x,
        ),
      },
      "Saved",
      true,
    );
  }
  return (
    <section className="habitCard" style={{ "--tint": colors[h.color] }}>
      <div className="split">
        <h3>
          <Icon />
          {name}
        </h3>
        <Btn
          icon={Ellipsis}
          label={t("Edit habit") + " · " + name}
          onClick={() => show("habit", h)}
        />
      </div>
      <div className="habitStatus">
        <Btn
          className="doneToday"
          aria-pressed={done}
          aria-label={name + " · " + t("Today")}
          onClick={() => toggle(today)}
        >
          <span>{done && <Check size={14} />}</span>
          {t(done ? "Done today" : "Mark done")}
        </Btn>
        <span>
          {t(weekly ? "Weekly" : "Daily")} · {stats.count}/{h.goal}
        </span>
      </div>
      <div className="habitDays">
        <span />
        {weekdays.map((w) => (
          <small key={w} title={t(w)}>
            <span className="weekdayFull">{t(w)}</span>
            <span className="weekdayShort">
              {date(shift(start, weekdays.indexOf(w))).toLocaleDateString(
                locale,
                { weekday: "narrow" },
              )}
            </span>
          </small>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <React.Fragment key={i}>
            <small>
              {date(shift(start, i * 7)).toLocaleDateString(locale, {
                day: "numeric",
                month: "short",
              })}
            </small>
            {weekdays.map((w, j) => {
              const d = shift(start, i * 7 + j),
                on = dates.has(d);
              return (
                <Btn
                  key={d}
                  className="tile"
                  label={
                    name +
                    " · " +
                    date(d).toLocaleDateString(locale, { dateStyle: "full" })
                  }
                  disabled={d > today}
                  aria-current={d === today ? "date" : undefined}
                  aria-pressed={on}
                  onClick={() => toggle(d)}
                >
                  {d === today && on ? <Check size={15} /> : on && <i />}
                </Btn>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="habitFoot">
        <Flame size={17} />
        {t("Streak")}{" "}
        <b>
          {stats.current} {t(weekly ? "weeks" : "days")}
        </b>
        <span /> {t("Best")} <b>{stats.best}</b>
      </div>
    </section>
  );
}
function YearMap() {
  const { db, t, today, locale } = useApp(),
    thisYear = +today.slice(0, 4);
  const [year, setYear] = useState(thisYear),
    [habit, mode] = useState(!!db.demo),
    [selected, pick] = useState(today);
  const values = useMemo(
    () => totals(db, habit),
    [db.sessions, db.habits, habit],
  );
  const grid = useMemo(() => yearGrid(year), [year]),
    cols = grid.length / 7;
  const years = [
    ...new Set([
      thisYear,
      thisYear - 1,
      year,
      ...db.sessions.map((s) => +s.date.slice(0, 4)),
      ...db.habits.flatMap((h) => h.dates.map((d) => +d.slice(0, 4))),
    ]),
  ].sort((a, b) => b - a);
  const value = (d) =>
    habit
      ? (values.get(d) || 0) + " " + t("check-ins")
      : fmt(values.get(d) || 0);
  const describe = (d) =>
    date(d).toLocaleDateString(locale, { dateStyle: "medium" }) +
    " · " +
    value(d);
  const previousDay = useRef(today);
  useEffect(() => {
    if (previousDay.current !== today && selected === previousDay.current) {
      setYear(thisYear);
      pick(today);
    }
    previousDay.current = today;
  }, [today, selected, thisYear]);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.scrollLeft =
      el.scrollWidth *
        (grid.indexOf(year === thisYear ? today : year + "-01-01") /
          grid.length) -
      el.clientWidth / 2;
  }, [year, today]);
  function navigate(e, d) {
    const delta = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -7, ArrowRight: 7 }[
      e.key
    ];
    if (!delta) return;
    e.preventDefault();
    const el = ref.current.querySelector(
      '[data-day="' + shift(d, delta) + '"]',
    );
    el?.focus();
  }
  return (
    <section className="yearMap">
      <div className="split">
        <h3>
          <Grid2X2 />
          {t("Yearly heatmap")}
        </h3>
        <div className="actions">
          <select
            aria-label={t("Metric")}
            value={habit ? "habits" : "time"}
            onChange={(e) => mode(e.target.value === "habits")}
          >
            <option value="time">{t("Study time")}</option>
            <option value="habits">{t("Habit check-ins")}</option>
          </select>
          <select
            aria-label={t("Year")}
            value={year}
            onChange={(e) => {
              setYear(+e.target.value);
              pick(
                +e.target.value === thisYear
                  ? today
                  : e.target.value + "-01-01",
              );
            }}
          >
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>
      <div ref={ref} className="heatScroll">
        <div className="heatLayout" style={{ "--cols": cols }}>
          {Array.from({ length: 12 }, (_, i) => {
            const d = year + "-" + String(i + 1).padStart(2, "0") + "-01";
            return (
              <small
                key={d}
                style={{
                  gridColumn: Math.floor(grid.indexOf(d) / 7) + 2,
                  gridRow: 1,
                }}
              >
                {date(d).toLocaleDateString(locale, { month: "short" })}
              </small>
            );
          })}
          {weekdays.map((w, i) => (
            <small key={w} style={{ gridColumn: 1, gridRow: i + 2 }}>
              {i % 2 === 0 ? t(w) : ""}
            </small>
          ))}
          {grid.map((d, i) => {
            const n = values.get(d) || 0,
              level = n
                ? (habit ? [2, 3, 4] : [30, 60, 120]).filter((min) => n >= min)
                    .length + 1
                : 0;
            const style = {
              gridColumn: Math.floor(i / 7) + 2,
              gridRow: (i % 7) + 2,
            };
            return d && d <= today ? (
              <Btn
                key={d}
                style={style}
                data-day={d}
                tabIndex={selected === d ? 0 : -1}
                aria-pressed={selected === d}
                className={"tile l" + level}
                label={describe(d)}
                onFocus={() => pick(d)}
                onKeyDown={(e) => navigate(e, d)}
                onClick={() => pick(d)}
              >
                {!!level && <i />}
              </Btn>
            ) : (
              <span key={i} style={style} className={d ? "later" : ""} />
            );
          })}
        </div>
      </div>
      <div className="split heatFoot">
        <output>{describe(selected)}</output>
        <div>
          {t("Less")}
          {[0, 1, 2, 3, 4].map((i) => (
            <span className={"tile l" + i} key={i}>
              {!!i && <i />}
            </span>
          ))}
          {t("More")}
        </div>
      </div>
    </section>
  );
}
export function Tracker() {
  const { db, t, show, today, locale } = useApp(),
    [offset, move] = useState(0);
  const end = shift(monday(today), offset + 6);
  const short = (d) =>
    date(d).toLocaleDateString(locale, { month: "short", day: "numeric" });
  return (
    <div className="tracker">
      <div className="split">
        <div className="actions">
          <Btn
            icon={ChevronLeft}
            label={t("Previous weeks")}
            onClick={() => move(offset - 35)}
          />
          <Btn onClick={() => move(0)} label={t("Current weeks")}>
            {short(shift(end, -34))} – {short(end)} · {end.slice(0, 4)}
          </Btn>
          <Btn
            icon={ChevronRight}
            label={t("Next weeks")}
            disabled={!offset}
            onClick={() => move(offset + 35)}
          />
        </div>
        <Btn icon={Plus} className="primary" onClick={() => show("habit")}>
          {t("Add habit")}
        </Btn>
      </div>
      <div className="habitCards">
        {db.habits.map((h) => (
          <Card key={h.id} h={h} offset={offset} />
        ))}
      </div>
      <YearMap />
    </div>
  );
}
