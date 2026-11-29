const db = require("../../config/database");
const { sum, mean, num, forecast, corr, chart } = require("../../utils/stats");
const studentRows = require("./studentStats");

module.exports = (sid) => {
  const q = (w) => db.prepare(`SELECT COUNT(*) n FROM absences a JOIN students s ON s.id=a.student_id WHERE s.school_id=? AND ${w}`).get(sid).n;
  const just = q("a.is_late=0 AND a.justified=1"), unj = q("a.is_late=0 AND a.justified=0"), late = q("a.is_late=1");
  const active = db.prepare("SELECT COUNT(*) n FROM students WHERE school_id=? AND left_school=0").get(sid).n || 1;
  const byClass = db.prepare("SELECT c.name n, COUNT(*) k FROM absences a JOIN students s ON s.id=a.student_id JOIN classrooms c ON c.id=s.classroom_id WHERE s.school_id=? AND a.is_late=0 GROUP BY c.id ORDER BY c.name").all(sid);
  const byMonth = db.prepare("SELECT substr(a.date,1,7) m, COUNT(*) k FROM absences a JOIN students s ON s.id=a.student_id WHERE s.school_id=? AND a.is_late=0 GROUP BY m ORDER BY m").all(sid);
  const rows = studentRows(sid).filter((r) => r.avg !== null);
  const repeat = rows.filter((r) => r.abs >= 5).sort((a, b) => b.abs - a.abs);
  const c = corr(rows.map((r) => r.abs), rows.map((r) => r.avg));
  return { title: "Dashboard des absences et retards", alerts: c < -0.4 ? ["Forte relation négative : plus on s'absente, plus la moyenne baisse."] : [],
    kpis: [["Absences", just + unj], ["Justifiées", just], ["Non justifiées", unj], ["Retards", late], ["Absences / élève", num((just + unj) / active, 1)], ["Corrélation absences/moyenne", num(c)]],
    charts: [chart("c1", "bar", "Absences par classe", byClass.map((r) => r.n), [{ label: "Absences", data: byClass.map((r) => r.k) }]),
      chart("c2", "line", "Évolution mensuelle des absences", byMonth.map((r) => r.m), [{ label: "Absences", data: byMonth.map((r) => r.k) }]),
      chart("c3", "scatter", "Absences vs moyenne (un point = un élève)", [], [{ label: "Élèves", data: rows.map((r) => ({ x: r.abs, y: +r.avg.toFixed(2) })) }])],
    tables: [{ title: "Élèves avec absences répétitives (≥ 5)", headers: ["Élève", "Classe", "Absences", "Moyenne"], rows: repeat.slice(0, 30).map((r) => [r.name, r.cls, r.abs, num(r.avg)]) }] };
};
