import { fresh, iso, shift, date } from "./model.js";
export function sample(today = iso()) {
  const d = fresh();
  d.target = 30;
  d.demo = true;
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
  d.plans = [
    { id: "p", date: shift(today, 2), name: "Revise calculus", time: "10:00" },
  ];
  return d;
}
