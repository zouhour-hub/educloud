const db = require("../../config/database");
const { sum, mean, num, forecast, corr, chart } = require("../../utils/stats");
const studentRows = require("./studentStats");

module.exports = (sid) => {
  const rows = studentRows(sid), graded = rows.filter((r) => r.avg !== null);
  const pass = graded.filter((r) => r.avg >= 10).length, pr = graded.length ? (100 * pass) / graded.length : 0;
  const byClass = db.prepare("SELECT c.name n, AVG(g.value) a FROM grades g JOIN students s ON s.id=g.student_id JOIN classrooms c ON c.id=s.classroom_id WHERE s.school_id=? AND s.left_school=0 GROUP BY c.id ORDER BY c.name").all(sid);
  const bySubj = db.prepare("SELECT sub.name n, AVG(g.value) a FROM grades g JOIN subjects sub ON sub.id=g.subject_id WHERE sub.school_id=? GROUP BY sub.id ORDER BY a DESC").all(sid);
  const byTerm = db.prepare("SELECT g.term t, AVG(g.value) a FROM grades g JOIN students s ON s.id=g.student_id WHERE s.school_id=? GROUP BY g.term ORDER BY g.term").all(sid);
  const weak = graded.filter((r) => r.avg < 10).sort((a, b) => a.avg - b.avg);
  return { title: "Dashboard pédagogique", alerts: [],
    kpis: [["Moyenne générale", num(mean(graded.map((r) => r.avg))) + "/20"], ["Taux de réussite", num(pr, 1) + " %"], ["Taux d'échec", num(100 - pr, 1) + " %"], ["Élèves en difficulté", weak.length]],
    charts: [chart("c1", "bar", "Moyenne par classe", byClass.map((r) => r.n), [{ label: "Moyenne", data: byClass.map((r) => +r.a.toFixed(2)) }]),
      chart("c2", "bar", "Classement des matières", bySubj.map((r) => r.n), [{ label: "Moyenne", data: bySubj.map((r) => +r.a.toFixed(2)) }]),
      chart("c3", "line", "Évolution par trimestre", byTerm.map((r) => "T" + r.t), [{ label: "Moyenne", data: byTerm.map((r) => +r.a.toFixed(2)) }])],
    tables: [{ title: "Élèves nécessitant un accompagnement pédagogique (moyenne < 10)", headers: ["Élève", "Classe", "Moyenne", "T1", "T3"],
      rows: weak.slice(0, 30).map((r) => [r.name, r.cls, num(r.avg), num(r.t1, 1), num(r.t3, 1)]) }] };
};
