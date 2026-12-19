import { fresh, iso, shift, date } from "./model.js";
export function sample(today = iso()) {
  const d = fresh();
  d.target = 30;
  d.demo = true;
  d.habits.forEach((h, i) => {
    // Deterministic, fictional history for the demo heatmap only.
    for (let j = 0; j < 365; j++) {
      const day = shift(today, -j);
      const score =
        (j * 37 + Math.floor(j / 7) * 11 + i * 29 + j * j * (i + 1)) % 101;
      const done =
        i === 2
          ? [1, 3, 5].includes(date(day).getDay()) && (j < 14 || score < 79)
          : j < 6
            ? j !== (i ? 0 : 5)
            : score < (i ? 62 : 77);
      if (done) h.dates.push(day);
    }
  });
  d.goals = ["JEE Main Revision", "Physics · Mechanics", "Maths Practice"].map(
    (name, i) => ({
      id: "goal" + i,
      name,
      subject: ["Chemistry", "Physics", "Maths"][i],
      start: shift(today, [-6, -9, -4][i]),
      end: shift(today, [12, 5, 9][i]),
      hours: [10, 14, 12][i],
      color: ["#7c9e13", "#7968bf", "#ea701b"][i],
      glyph: ["Flag", "Book", "Lab"][i],
      milestones: ["Organic chemistry", "Vectors", "Algebra"][i],
    }),
  );
  [120, 210, 150, 195, 225, 195, 345].forEach((v, i) => {
    for (let j = 0; j < 2; j++) {
      let k = (i + j) % 3,
        g = d.goals[k],
        day = shift(
          today,
          i === 6 && Date.now() - new Date(today + "T00:00") < 345 * 60000
            ? -1
            : i - 6,
        );
      d.sessions.push({
        id: "s" + i + j,
        created: date(day).getTime() + j,
        date: day,
        subject: i === 2 && j === 1 ? "Science" : g.subject,
        minutes: Math.floor(v / 2) + j * (v % 2),
        confidence: Math.min(5, 3 + j + Math.floor(i / 3)),
        goal: i === 2 && j === 1 ? "" : g.id,
        chapter: g.milestones,
        topic: ["Reactions", "Force", "Equations"][k],
        type: j ? "Practice" : "Revision",
      });
    }
  });
  d.syllabus = [
    "Electric charges",
    "Current electricity",
    "Magnetism",
    "Ray optics",
    "Wave optics",
  ].map((chapter, i) => ({
    id: "unit-" + i,
    exam: "Class 12",
    subject: "Physics",
    chapter,
    topic: "",
    hours: 2,
    activity: "Theory",
    stage: i < 2 ? "Completed" : i === 2 ? "Learning" : "Not started",
  }));
  d.plans = [
    ...["Ray optics", "Electrochemistry", "Integrals"].map((name, i) => ({
      name,
      id: "block-" + i,
      subject: ["Physics", "Chemistry", "Maths"][i],
      chapter: name,
      date: today,
      duration: [20, 25, 30][i],
      time: ["09:30", "09:55", "10:25"][i],
    })),
    { id: "p", date: shift(today, 2), name: "Revise calculus", time: "10:00" },
  ];
  return d;
}
