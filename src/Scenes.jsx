import React, { useState } from "react";
import {
  Check,
  Plus,
  ChevronLeft,
  ChevronRight,
  Play,
  CalendarDays,
  Compass,
} from "lucide-react";
import { Btn, Panel, useApp } from "./core";
import { Lab } from "./time";
import { label, length, mins, orderDate, objective } from "./learning";
import { fmt } from "./model";
import { startTask } from "./planner";

export function StudyRoom() {
  return (
    <div className="roomScene">
      <Lab />
    </div>
  );
}
const points = [
  [17, 84],
  [37, 61],
  [60, 42],
  [71, 26],
  [80, 9],
];
export function JourneyMap() {
  const ctx = useApp(),
    { db, t, show, go } = ctx;
  const [filter, choose] = useState(""),
    [id, select] = useState("");
  const all = db.syllabus.filter((x) => !x.archived),
    subjects = [...new Set(all.map((x) => x.subject))];
  const subject = subjects.includes(filter) ? filter : "";
  const rows = all.filter((x) => !subject || x.subject === subject);
  const item =
    rows.find((x) => x.id === id) ||
    rows.find((x) => x.stage !== "Completed") ||
    rows[0];
  const offset = Math.max(0, Math.floor(rows.indexOf(item) / 5) * 5);
  return (
    <div className="trail">
      <div className="stack">
        <div className="actions">
          <select
            aria-label={t("Subject")}
            value={subject}
            onChange={(e) => {
              choose(e.target.value);
              select("");
            }}
          >
            <option value="">{t("All subjects")}</option>
            {subjects.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <Btn
            icon={Plus}
            label={t("Add activity")}
            className="primary"
            onClick={() => show("syllabus", { subject })}
          />
        </div>
        {item ? (
          <>
            <div className="split">
              <Btn
                icon={ChevronLeft}
                label={t("Previous")}
                disabled={!offset}
                onClick={() => select(rows[offset - 5].id)}
              />
              <b>
                {rows.filter((x) => x.stage === "Completed").length} /{" "}
                {rows.length} {t("Completed")}
              </b>
              <Btn
                icon={ChevronRight}
                label={t("Next")}
                disabled={offset + 5 >= rows.length}
                onClick={() => select(rows[offset + 5].id)}
              />
            </div>
            {rows.slice(offset, offset + 5).map((x, i) => (
              <Btn
                className="trailRow"
                key={x.id}
                aria-pressed={item === x}
                onClick={() => select(x.id)}
              >
                <span>
                  {x.stage === "Completed" ? <Check /> : offset + i + 1}
                </span>
                <div>
                  {x.topic || x.chapter || x.subject}
                  <small>
                    {t(x.activity || "Study")} · {t(x.stage)}
                  </small>
                </div>
              </Btn>
            ))}
            <Panel title={item.subject} icon={Compass}>
              <b>
                {[item.chapter, item.topic].filter(Boolean).join(" · ") ||
                  t(item.activity || "Study")}
              </b>
              <div className="actions">
                <Btn
                  icon={Play}
                  className="primary"
                  onClick={() =>
                    show("start", {
                      ...objective(item),
                      unit: item.id,
                      name: label(item),
                    })
                  }
                >
                  {t(db.timer ? "Focus" : "Start studying")}
                </Btn>
                <Btn onClick={() => show("syllabus", item)}>{t("Edit")}</Btn>
              </div>
            </Panel>
          </>
        ) : (
          <>
            <p>
              {t("Add a subject, then fill in chapters and topics as you go.")}
            </p>
            <Btn className="outline" onClick={() => go("Syllabus")}>
              {t("Syllabus")}
            </Btn>
          </>
        )}
      </div>
      <div className="trailArt">
        {rows.slice(offset, offset + 5).map((x, i) => (
          <Btn
            key={x.id}
            aria-pressed={item === x}
            className={x.stage === "Completed" ? "reached" : ""}
            label={label(x)}
            style={{ left: points[i][0] + "%", top: points[i][1] + "%" }}
            onClick={() => select(x.id)}
          >
            {x.stage === "Completed" ? <Check /> : offset + i + 1}
          </Btn>
        ))}
      </div>
    </div>
  );
}
const hues = ["#437fe3", "#d26937", "#4d987d", "#986ad5", "#bd5266"];
export function DayDial() {
  const ctx = useApp(),
    { db, t, today, show, locale } = ctx;
  const rows = db.plans
    .filter((x) => x.date === today && !x.skipped)
    .sort(orderDate);
  const [id, select] = useState("");
  const current =
    rows.find((x) => x.id === id) || rows.find((x) => !x.done) || rows[0];
  const d = new Date(),
    minute = d.getHours() * 60 + d.getMinutes();
  const point = (m, r) => [
    180 + r * Math.sin((m * Math.PI) / 720),
    180 - r * Math.cos((m * Math.PI) / 720),
  ];
  return (
    <div className="dialView">
      <svg viewBox="0 0 360 360" role="img" aria-label={t("Day dial")}>
        <circle
          cx="180"
          cy="180"
          r="144"
          fill="none"
          stroke="var(--line)"
          strokeWidth="25"
        />
        {Array.from({ length: 96 }, (_, i) => {
          const [x, y] = point(i * 15, 130),
            [x2, y2] = point(i * 15, i % 4 ? 126 : 121);
          return (
            <path
              key={i}
              d={"M" + x + " " + y + "L" + x2 + " " + y2}
              stroke="var(--muted)"
              strokeWidth="1"
            />
          );
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = point(120 * i, 108);
          return (
            <text
              key={i}
              x={x}
              y={y + 4}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="12"
            >
              {i * 2 || "00"}
            </text>
          );
        })}
        {rows.map((x, i) => (
          <circle
            key={x.id}
            cx="180"
            cy="180"
            r="144"
            fill="none"
            stroke={hues[i % 5]}
            strokeWidth={x === current ? 32 : 23}
            pathLength="1440"
            strokeDasharray={length(x) + " 1440"}
            strokeDashoffset={-mins(x.time)}
            transform="rotate(-90 180 180)"
            onClick={() => select(x.id)}
            style={{ cursor: "pointer" }}
          >
            <title>{x.time + " · " + x.name}</title>
          </circle>
        ))}
        <g transform={"rotate(" + minute / 4 + " 180 180)"}>
          <path d="M180 10V90" stroke="#eb4d35" strokeWidth="2" />
          <circle cx="180" cy="10" r="4" fill="#eb4d35" />
        </g>
        <text
          x="180"
          y="177"
          textAnchor="middle"
          fill="var(--ink)"
          fontSize="27"
          fontWeight="700"
        >
          {d.toLocaleTimeString(locale, {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </text>
        <text
          x="180"
          y="201"
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="13"
        >
          {t("Today")}
        </text>
      </svg>
      <Panel
        title="Today’s plan"
        icon={CalendarDays}
        extra={
          <Btn icon={Plus} className="outline" onClick={() => show("plan")}>
            {t("Plan study")}
          </Btn>
        }
      >
        {!current && (
          <p>{t("No tasks here. Add a study block or build a timetable.")}</p>
        )}
        {rows.map((x, i) => (
          <Btn
            key={x.id}
            className="dialLine"
            aria-pressed={x === current}
            style={{ borderLeftColor: hues[i % 5] }}
            onClick={() => select(x.id)}
          >
            {x.time}
            <b>{x.name}</b>
            {x.done ? <Check /> : fmt(length(x))}
          </Btn>
        ))}
        {current && (
          <div className="actions">
            {!current.done && (
              <Btn
                icon={Play}
                className="primary"
                onClick={() =>
                  startTask(ctx, { ...current, planId: current.id })
                }
              >
                {t("Start studying")}
              </Btn>
            )}
            <Btn className="outline" onClick={() => show("plan", current)}>
              {t("Edit")}
            </Btn>
          </div>
        )}
      </Panel>
    </div>
  );
}
