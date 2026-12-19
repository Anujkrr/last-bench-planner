import React, { useState } from "react";
import { Btn, Dialog, Panel, Field, data, useApp, choices } from "./core";
import {
  uid,
  fmt,
  iso,
  norm,
  group,
  decimal,
  sum,
  shift,
  days,
  date,
} from "./model";
import {
  objective,
  identity,
  upsert,
  schedule,
  nextReview,
  intervals,
  validSteps,
  words,
  testError,
  scores,
  trends,
  orderDate,
  label,
} from "./learning";
import { startTask } from "./planner";
import {
  BookOpen,
  CalendarCheck,
  ListChecks,
  Plus,
  Trash2,
  Pencil,
  ArrowUp,
  ArrowDown,
  Play,
  History,
} from "lucide-react";
const stages = [
  "Not started",
  "Learning",
  "Practicing",
  "Revision pending",
  "Test pending",
  "Completed",
  "Needs improvement",
];
const activities = [
  "Theory",
  "Concepts",
  "Notes",
  "Formula revision",
  "Practice questions",
  "Previous year questions",
  "Revision",
  "Chapter test",
];
const types = [
  "Conceptual mistake",
  "Calculation mistake",
  "Formula mistake",
  "Misreading the question",
  "Time management",
  "Careless mistake",
  "Knowledge gap",
];
const keys = {
  syllabus: "Learning activity",
  tests: "Record test",
  mistakes: "Mistake notebook",
  revisions: "Schedule revision",
};
const marks = {
  max: "Maximum marks",
  marks: "Obtained marks",
  total: "Total questions",
  correct: "Correct answers",
  wrong: "Incorrect answers",
  blank: "Unattempted",
  penalty: "Penalty per error",
  taken: "Time taken (min)",
};
export function AcademicForm({ k, item = {} }) {
  const { db, p, t, today, save, close } = useApp(),
    [error, set] = useState("");
  let unit = k === "syllabus",
    exam = k === "tests",
    mistake = k === "mistakes",
    review = k === "revisions";
  function submit(e) {
    const v = data(e),
      x = { ...item, ...v, id: item.id || uid() };
    for (const f of Object.keys(v))
      if (typeof x[f] === "string") x[f] = x[f].trim();
    if (
      !x.subject ||
      (exam && !x.name) ||
      (mistake && (!x.question || !x.mistake || !x.fix))
    )
      return set("Fill in the required fields.");
    let d = { ...db };
    if (exam) {
      for (const f of Object.keys(marks)) x[f] = +x[f];
      const error = testError(x);
      if (error) return set(error);
      if (
        db.tests.some(
          (y) =>
            y.id !== x.id &&
            x.date === y.date &&
            norm(x.name) === norm(y.name) &&
            identity(x) === identity(y),
        )
      )
        return set("Already recorded.");
    }
    if (unit) {
      x.hours = +x.hours;
      const duplicate = (y) =>
        y.id !== x.id &&
        identity(x) === identity(y) &&
        y.exam === x.exam &&
        y.activity === x.activity;
      if (db.syllabus.some(duplicate)) return set("Already recorded.");
      if (item.id)
        for (const a of [
          "plans",
          "sessions",
          "revisions",
          "tests",
          "mistakes",
          "recalls",
        ]) {
          d[a] = db[a].map((y) =>
            y.unit === x.id
              ? {
                  ...y,
                  subject: x.subject,
                  chapter: x.chapter,
                  ...(a === "tests" ? {} : { topic: x.topic }),
                }
              : y,
          );
        }
    }
    if (review) {
      if (
        db.revisions.some((y) => identity(x) === identity(y) && x.id !== y.id)
      )
        return set("Already scheduled. Edit the existing revision.");
      Object.assign(x, {
        stage: item.stage || 0,
        remind: !!v.remind,
        reminderId: uid(),
        rating: "",
        delay: 0,
        type: "Revision",
      });
    }
    if (mistake && x.revise) {
      let existing = d.revisions.find((r) => r.mistakeId === x.id);
      if (
        d.revisions.some(
          (r) => r.id !== existing?.id && identity(r) === identity(x),
        )
      )
        return set("Already scheduled. Edit the existing revision.");
      d.revisions = upsert(d.revisions, {
        ...objective(x),
        id: existing?.id || uid(),
        stage: 0,
        date: x.revise,
        reminderId: uid(),
        remind: true,
        mistakeId: x.id,
        type: "Revision",
      });
      delete x.revise;
    }
    if (new Set(d.revisions.map(identity)).size !== d.revisions.length)
      return set("Already scheduled. Edit the existing revision.");
    d[k] =
      unit && item.id
        ? db[k].map((y) => (y.id === x.id ? x : y))
        : upsert(db[k], x);
    if (save(d, "Saved")) close();
  }
  return (
    <Dialog title={keys[k]}>
      <form onSubmit={submit}>
        {unit && (
          <Field
            name="exam"
            label="Class or examination"
            value={item.exam || p.exam}
          />
        )}
        {exam && (
          <Field name="name" label="Test name" value={item.name} required />
        )}
        <div className="pair">
          <Field
            name="subject"
            label="Subject"
            list="subjectList"
            maxLength={90}
            value={item.subject}
            required
          />
          <Field name="chapter" label="Chapter" value={item.chapter} />
        </div>
        <datalist id="subjectList">
          {[
            ...new Set([
              ...words(p.subjects),
              ...db.syllabus.map((x) => x.subject),
            ]),
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </datalist>
        {!exam && <Field name="topic" label="Topic" value={item.topic} />}
        {unit ? (
          <>
            <div className="pair">
              <Field
                name="activity"
                label="Activity"
                options={activities}
                value={item.activity}
              />
              <Field
                name="stage"
                label="Learning stage"
                options={stages}
                value={item.stage}
              />
              <Field
                type="number"
                name="hours"
                min="0"
                max="10000"
                step="0.25"
                label="Estimated hours"
                value={item.hours ?? 1}
                required
              />
              <Field
                type="date"
                name="deadline"
                label="Deadline"
                value={item.deadline || p.examDate}
              />
            </div>
            <Field
              name="goal"
              label="Linked goal"
              options={choices(db, t)}
              value={item.goal}
            />
          </>
        ) : (
          <Field
            name="date"
            label={review ? "Revision date" : "Date"}
            type="date"
            required
            max={review ? undefined : today}
            value={item.date || today}
          />
        )}
        {exam && (
          <>
            <div className="pair">
              {Object.entries(marks).map(([n, l]) => (
                <Field
                  key={n}
                  name={n}
                  type="number"
                  required
                  min={n === "marks" ? -100000 : 0}
                  max={1000000}
                  step={
                    ["total", "correct", "wrong", "blank"].includes(n)
                      ? 1
                      : "any"
                  }
                  label={l}
                  value={item[n] ?? (n === "penalty" ? 0 : "")}
                />
              ))}
            </div>
            <Field
              name="difficulty"
              label="Difficulty"
              options={["Normal", "Easy", "Hard"]}
              value={item.difficulty}
            />
          </>
        )}
        {mistake && (
          <>
            <Field
              name="category"
              label="Mistake type"
              options={types}
              value={item.category}
            />
            <Field
              name="test"
              label="Linked test"
              options={[
                ["", t("None")],
                ...db.tests.map((y) => [y.id, y.name]),
              ]}
              value={item.test}
            />
            <Field
              name="question"
              label="Question or reference"
              required
              value={item.question}
            />
            <Field
              name="mistake"
              label="Original mistake"
              required
              value={item.mistake}
            />
            <Field
              name="fix"
              label="Correct approach"
              required
              value={item.fix}
            />
            <Field
              name="revise"
              type="date"
              label="Revision date"
              value={
                db.revisions.find((y) => y.mistakeId === item.id && item.id)
                  ?.date
              }
            />
          </>
        )}
        {review && (
          <label className="inline">
            <input
              type="checkbox"
              name="remind"
              defaultChecked={item.remind ?? true}
            />
            {t("Reminder")}
          </label>
        )}
        <Field
          name="notes"
          type="textarea"
          label={mistake ? "Personal explanation" : "Notes"}
          value={item.notes}
        />
        {error && (
          <p role="alert" className="error">
            {t(error)}
          </p>
        )}
        <button className="primary">{t("Save")}</button>
      </form>
    </Dialog>
  );
}
function Tools({ k, x }) {
  const { show, t, remove } = useApp();
  return (
    <div className="actions">
      <Btn icon={Pencil} label={t("Edit")} onClick={() => show(k, x)} />
      <Btn icon={Trash2} label={t("Delete")} onClick={() => remove(k, x)} />
    </div>
  );
}
function Unit({ x }) {
  const { db, show, t, save } = useApp(),
    a = db.syllabus,
    i = a.indexOf(x);
  const seed = { ...objective(x), unit: x.id };
  function move(n) {
    let b = a.slice();
    b.splice(i, 1);
    b.splice(i + n, 0, x);
    save({ ...db, syllabus: b });
  }
  const stats = db.tests
    .filter((y) => y.unit === x.id)
    .map((y) => scores(y).pct + "%");
  return (
    <article className="studyRow">
      <div className="split">
        <b>
          {t(x.activity)} · {t(x.stage)}
        </b>
        <Tools k="syllabus" x={x} />
      </div>
      <small>
        {x.hours} {t("hrs")} ·{" "}
        {fmt(sum(db.sessions.filter((y) => y.unit === x.id)))} {t("Studied")} ·{" "}
        {x.deadline} {stats.join(" → ")}{" "}
        {db.revisions.find((y) => y.unit === x.id)?.date}
      </small>
      {x.notes && <p>{x.notes}</p>}
      <div className="actions">
        <Btn
          className="outline"
          onClick={() =>
            show("plan", {
              ...seed,
              name: t(x.activity) + " · " + label(x),
              deadline: x.deadline || "",
            })
          }
        >
          {t("Plan study")}
        </Btn>
        <Btn onClick={() => show("entry", seed)}>{t("Log study")}</Btn>
        <Btn onClick={() => show("revisions", seed)}>{t("Revision")}</Btn>
        <Btn
          onClick={() =>
            show("tests", {
              subject: x.subject,
              chapter: x.chapter,
              unit: x.id,
            })
          }
        >
          {t("Record test")}
        </Btn>
        <Btn onClick={() => show("syllabus", { ...seed, exam: x.exam })}>
          {t("Add activity")}
        </Btn>
        {x.stage === "Completed" && (
          <Btn
            onClick={() =>
              save({
                ...db,
                syllabus: a.map((y) =>
                  y.id === x.id ? { ...y, archived: !x.archived } : y,
                ),
              })
            }
          >
            {t(x.archived ? "Restore" : "Archive")}
          </Btn>
        )}
        <Btn
          label={t("Move up")}
          icon={ArrowUp}
          disabled={!i}
          onClick={() => move(-1)}
        />
        <Btn
          label={t("Move down")}
          icon={ArrowDown}
          disabled={i === a.length - 1}
          onClick={() => move(1)}
        />
      </div>
    </article>
  );
}
export function Syllabus() {
  const { db, t, show, save } = useApp();
  function arrange(key, group, groups, index, offset) {
    const ids = new Set(group.map((x) => x.id));
    if (!offset) {
      const value = prompt(t("Rename"), group[0][key])?.trim();
      if (!value || value === group[0][key]) return;
      if (groups.some(([v]) => norm(v) === norm(value)) || value.length > 90)
        return alert(t("Already recorded."));
      let next = {
        ...db,
        syllabus: db.syllabus.map((x) =>
          ids.has(x.id) ? { ...x, [key]: value } : x,
        ),
      };
      if (key !== "exam")
        for (const k of [
          "plans",
          "sessions",
          "tests",
          "mistakes",
          "revisions",
          "recalls",
        ])
          next[k] = db[k].map((x) =>
            ids.has(x.unit) && !(k === "tests" && key === "topic")
              ? { ...x, [key]: value }
              : x,
          );
      if (new Set(next.revisions.map(identity)).size !== next.revisions.length)
        return alert(t("Already scheduled. Edit the existing revision."));
      save(next, "Saved", true);
    } else {
      const other = groups[index + offset][1];
      const a = db.syllabus.filter((x) => !ids.has(x.id));
      const indices = other.map((x) => a.indexOf(x));
      a.splice(
        offset < 0 ? Math.min(...indices) : Math.max(...indices) + 1,
        0,
        ...group,
      );
      save({ ...db, syllabus: a }, "Saved", true);
    }
  }
  function tree(rows, i = 0) {
    if (i === 4) return rows.map((x) => <Unit key={x.id} x={x} />);
    const key = ["exam", "subject", "chapter", "topic"][i];
    const groups = group(rows, (x) => x[key] || "");
    return groups.map(([v, a], index) => {
      let count = a.filter((x) => x.stage === "Completed").length;
      const children = tree(a, i + 1);
      return v ? (
        <details className="branch" key={v} open={i < 2 || rows.length < 8}>
          <summary>
            {v}
            <small>
              {count}/{a.length} · {Math.round((100 * count) / a.length)}%
            </small>
          </summary>
          <div className="actions branchActions">
            <Btn
              onClick={() => arrange(key, a, groups, index, 0)}
              icon={Pencil}
            >
              {t("Rename")}
            </Btn>
            {groups.length > 1 && (
              <>
                <Btn
                  label={t("Move up")}
                  disabled={!index}
                  icon={ArrowUp}
                  onClick={() => arrange(key, a, groups, index, -1)}
                />
                <Btn
                  label={t("Move down")}
                  disabled={index === groups.length - 1}
                  icon={ArrowDown}
                  onClick={() => arrange(key, a, groups, index, 1)}
                />
              </>
            )}
          </div>
          {children}
        </details>
      ) : (
        <div key={v}>{children}</div>
      );
    });
  }
  return (
    <Panel
      icon={BookOpen}
      title="Syllabus"
      extra={
        <Btn icon={Plus} className="primary" onClick={() => show("syllabus")}>
          {t("Add activity")}
        </Btn>
      }
    >
      <p>
        {t(
          "Completion counts finished activities. Check tests and recall separately.",
        )}
      </p>
      {db.syllabus.length > 0 && (
        <div className="numbers">
          {[
            [
              "Completed",
              db.syllabus.filter((x) => x.stage === "Completed").length +
                "/" +
                db.syllabus.length,
            ],
            [
              "Remaining",
              fmt(
                db.syllabus
                  .filter((x) => x.stage !== "Completed")
                  .reduce((n, x) => n + x.hours * 60, 0),
              ),
            ],
            [
              "Remaining chapters",
              new Set(
                db.syllabus
                  .filter((x) => x.chapter && x.stage !== "Completed")
                  .map((x) => [x.exam, x.subject, x.chapter].join("|")),
              ).size,
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <small>{t(k)}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
      )}
      {tree(db.syllabus.filter((x) => !x.archived))}
      {!db.syllabus.length && (
        <p>{t("Add a subject, then fill in chapters and topics as you go.")}</p>
      )}
      {db.syllabus.some((x) => x.archived) && (
        <details>
          <summary>{t("Archived")}</summary>
          {tree(db.syllabus.filter((x) => x.archived))}
        </details>
      )}
    </Panel>
  );
}
export function Tests() {
  const { db, t, show } = useApp();
  return (
    <Panel
      icon={ListChecks}
      title="Test performance"
      extra={
        <Btn icon={Plus} className="primary" onClick={() => show("tests")}>
          {t("Record test")}
        </Btn>
      }
    >
      <small>
        {t(
          "Compare percentages within the same subject, chapter and difficulty.",
        )}
      </small>
      {!db.tests.length && (
        <p>{t("Record two similar tests to see change.")}</p>
      )}
      {trends(db).map(({ a, x, k, delta }) => (
        <div key={k} className="studyRow">
          <h3>
            {label(x)} · {t(x.difficulty)}
          </h3>
          <p>
            {a.map((y) => scores(y).pct + "%").join(" → ")}{" "}
            {delta !== null && " (" + (delta > 0 ? "+" : "") + delta + " pp)"}
          </p>
          {[...a].reverse().map((y) => {
            let r = scores(y);
            return (
              <div key={y.id} className="studyRow">
                <div className="split">
                  <b>
                    {y.name} · {y.marks}/{y.max}
                  </b>
                  <Tools k="tests" x={y} />
                </div>
                <small>
                  {y.date} · {t("Accuracy")}{" "}
                  {r.accuracy === null ? "—" : r.accuracy + "%"} ·{" "}
                  {t("Attempt rate")} {r.attempt}% · {t("Time per attempt")}{" "}
                  {r.seconds === null ? "—" : r.seconds + "s"}
                </small>
                {y.notes}
                <Btn
                  className="text"
                  onClick={() =>
                    show("mistakes", {
                      subject: y.subject,
                      chapter: y.chapter,
                      test: y.id,
                      date: y.date,
                    })
                  }
                >
                  {t("Add mistake")}
                </Btn>
              </div>
            );
          })}
        </div>
      ))}
    </Panel>
  );
}
export function Mistakes() {
  const ctx = useApp(),
    { db, t, show, save } = ctx,
    [q, search] = useState(""),
    [type, filter] = useState(""),
    [sub, subject] = useState("");
  const list = db.mistakes
    .filter(
      (x) =>
        (!sub || x.subject === sub) &&
        (!type || x.category === type) &&
        norm([label(x), x.question, x.mistake, x.fix].join(" ")).includes(
          norm(q),
        ),
    )
    .sort(
      (a, b) => Number(!!a.resolved) - Number(!!b.resolved) || orderDate(a, b),
    );
  return (
    <Panel
      icon={BookOpen}
      title="Mistake notebook"
      extra={
        <Btn className="primary" onClick={() => show("mistakes")}>
          {t("Add mistake")}
        </Btn>
      }
    >
      <div className="actions">
        <input
          type="search"
          aria-label={t("Search")}
          placeholder={t("Search")}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label={t("Subject")}
          onChange={(e) => subject(e.target.value)}
        >
          <option value="">{t("All subjects")}</option>
          {[...new Set(db.mistakes.map((x) => x.subject))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label={t("Mistake type")}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">{t("Mistake type")}</option>
          {types.map((x) => (
            <option key={x} value={x}>
              {t(x)}
            </option>
          ))}
        </select>
      </div>
      {!list.length && <p>{t("Add a mistake or change the filters.")}</p>}
      {group(
        list.filter((x) => !x.resolved),
        (x) => x.subject + " · " + t(x.category),
      ).map(
        ([k, a]) =>
          a.length > 1 && (
            <p key={k}>
              {t("Repeated mistakes")} · {k} × {a.length}
            </p>
          ),
      )}
      {list.map((x) => (
        <article className="studyRow" key={x.id}>
          <div className="split">
            <b>
              {label(x)} · {t(x.category)}
            </b>
            <Tools k="mistakes" x={x} />
          </div>
          <small>
            {x.date} · {db.tests.find((y) => y.id === x.test)?.name} ·{" "}
            {x.resolved ? t("Resolved") : t("Open mistake")}{" "}
            {db.revisions.find((y) => y.mistakeId === x.id)?.date}
          </small>
          <p>{x.question}</p>
          <details>
            <summary>{t("Correct approach")}</summary>
            {x.mistake} → {x.fix}
            <p>{x.notes}</p>
          </details>
          <div className="actions">
            <Btn
              onClick={() =>
                startTask(ctx, {
                  ...x,
                  name: x.question,
                  type: "Practice",
                  duration: 15,
                })
              }
            >
              {t("Practice again")}
            </Btn>
            <Btn
              onClick={() =>
                show("revisions", { ...objective(x), mistakeId: x.id })
              }
            >
              {t("Schedule revision")}
            </Btn>
            <Btn
              onClick={() =>
                save(
                  {
                    ...db,
                    mistakes: upsert(db.mistakes, {
                      ...x,
                      resolved: !x.resolved,
                    }),
                  },
                  "Saved",
                  true,
                )
              }
            >
              {t(x.resolved ? "Reopen" : "Mark resolved")}
            </Btn>
          </div>
        </article>
      ))}
    </Panel>
  );
}
export function Recall({ item: x, skip = false }) {
  const { db, t, p, today, save, close } = useApp(),
    [rating, set] = useState("Good");
  const next = nextReview(p, x, rating, today);
  return (
    <Dialog title={skip ? "Skip" : "Rate recall"}>
      <form
        onSubmit={(e) => {
          const v = data(e);
          const r = {
            ...x,
            id: uid(),
            revision: x.id,
            date: today,
            rating: skip ? "Skipped" : rating,
            reason: v.reason || "",
            next: skip ? "" : next.date,
          };
          if (!db.revisions.some((y) => y.id === x.id)) return close();
          if (
            save(
              {
                ...db,
                recalls: [r, ...db.recalls],
                revisions: skip
                  ? db.revisions.filter((y) => y.id !== x.id)
                  : upsert(db.revisions, next),
              },
              "Saved",
              true,
            )
          )
            close();
        }}
      >
        <b>{label(x)}</b>
        {skip ? (
          <Field name="reason" label="Reason" required pattern=".*\S.*" />
        ) : (
          <>
            <Field
              name="rating"
              label="Recall"
              value={rating}
              onChange={(e) => set(e.target.value)}
              options={["Forgot", "Difficult", "Good", "Easy"]}
            />
            <p>
              {t(rating)} · +{next.delay} {t(next.delay === 1 ? "day" : "days")}{" "}
              → {next.date}
            </p>
          </>
        )}
        <button className="primary">{t("Save")}</button>
      </form>
    </Dialog>
  );
}
export function Revision() {
  const ctx = useApp(),
    { db, p, t, pref, save, today, show } = ctx;
  const list = [...db.revisions].sort(orderDate);
  return (
    <>
      <Panel
        icon={CalendarCheck}
        title="Revision calendar"
        extra={
          <Btn
            className="primary"
            icon={Plus}
            onClick={() => show("revisions")}
          >
            {t("Schedule revision")}
          </Btn>
        }
      >
        <details>
          <summary>
            {t("Intervals")} · {intervals(p).join(" → ")}
          </summary>
          <form
            onSubmit={(e) => {
              const a = words(data(e).steps).map(Number);
              if (!validSteps(a))
                return alert(
                  t("Enter increasing intervals from 1 to 365 days."),
                );
              pref({ intervals: a.join(",") });
            }}
          >
            <Field
              name="steps"
              label="Intervals"
              value={intervals(p).join(",")}
            />
            <button className="outline">{t("Save")}</button>
          </form>
        </details>
        {!list.length && (
          <p>{t("Schedule a revision here or after a session.")}</p>
        )}
        {group(list, (x) => x.date).map(([d, a]) => (
          <div key={d} className="studyRow">
            <h3>
              {t(
                d < today ? "Overdue" : d === today ? "Due today" : "Upcoming",
              )}{" "}
              · {d}
            </h3>
            {a.map((x) => (
              <article className="studyRow" key={x.id}>
                <div className="split">
                  <b>{label(x)}</b>
                  <Tools k="revisions" x={x} />
                </div>
                {x.notes}
                {!!x.delay && (
                  <small>
                    {t(x.rating || "Intervals")} · +{x.delay}{" "}
                    {t(x.delay === 1 ? "day" : "days")}
                  </small>
                )}
                <div className="actions">
                  <Btn className="primary" onClick={() => show("recall", x)}>
                    {t("Mark revised")}
                  </Btn>
                  <Btn
                    icon={Play}
                    onClick={() =>
                      startTask(ctx, {
                        ...x,
                        planId: "",
                        revision: x.id,
                        duration: 15,
                      })
                    }
                  >
                    {t("Start now")}
                  </Btn>
                  <Btn
                    onClick={() =>
                      save(
                        {
                          ...db,
                          revisions: upsert(db.revisions, {
                            ...x,
                            date: shift(d > today ? d : today, 1),
                            reminderId: uid(),
                            delay: 0,
                          }),
                        },
                        "Saved",
                        true,
                      )
                    }
                  >
                    {t("Snooze one day")}
                  </Btn>
                  <Btn onClick={() => show("skip", x)}>{t("Skip")}</Btn>
                </div>
              </article>
            ))}
          </div>
        ))}
      </Panel>
      <Panel icon={History} title="Revision history">
        {!db.recalls.length && (
          <p>{t("Rate recall after your next revision.")}</p>
        )}
        {db.recalls.map((x) => (
          <div className="split" key={x.id}>
            <p>
              {x.date} · {label(x)} · {t(x.rating)} {x.reason || x.next}
            </p>
            <Btn
              label={t("Delete")}
              icon={Trash2}
              onClick={() => ctx.remove("recalls", x)}
            />
          </div>
        ))}
      </Panel>
    </>
  );
}
