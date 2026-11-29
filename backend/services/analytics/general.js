const db = require("../../config/database");
const { sum, mean, num, forecast, corr, chart } = require("../../utils/stats");
const studentRows = require("./studentStats");

module.exports = (sid) => {
  const school = db.prepare("SELECT * FROM schools WHERE id=?").get(sid);
  const total = db.prepare("SELECT COUNT(*) n FROM students WHERE school_id=? AND left_school=0").get(sid).n;
  const teachers = db.prepare("SELECT COUNT(*) n FROM users WHERE school_id=? AND role='TEACHER'").get(sid).n;
  const cls = db.prepare("SELECT c.name, c.level, c.capacity, (SELECT COUNT(*) FROM students s WHERE s.classroom_id=c.id AND s.left_school=0) n FROM classrooms c WHERE c.school_id=? ORDER BY c.name").all(sid);
  const years = db.prepare("SELECT enrolled_year y, COUNT(*) n FROM students WHERE school_id=? GROUP BY y ORDER BY y").all(sid);
  const levels = {};
  cls.forEach((c) => (levels[c.level] = (levels[c.level] || 0) + c.n));
  const alerts = [];
  cls.forEach((c) => { if (c.n > c.capacity) alerts.push(`Classe ${c.name} surchargée : ${c.n}/${c.capacity}.`); else if (c.n < 0.5 * c.capacity) alerts.push(`Classe ${c.name} sous-remplie : ${c.n}/${c.capacity}.`); });
  return { title: "Dashboard général", alerts,
    kpis: [["Élèves actifs", total], ["Enseignants", teachers], ["Classes", cls.length], ["Capacité d'accueil", school.capacity], ["Taux d'occupation", Math.round((100 * total) / school.capacity) + " %"]],
    charts: [chart("c1", "bar", "Élèves par niveau", Object.keys(levels), [{ label: "Élèves", data: Object.values(levels) }]),
      chart("c2", "bar", "Effectif vs capacité par classe", cls.map((c) => c.name), [{ label: "Effectif", data: cls.map((c) => c.n) }, { label: "Capacité", data: cls.map((c) => c.capacity) }]),
      chart("c3", "line", "Évolution des inscriptions par année", years.map((r) => String(r.y)), [{ label: "Inscriptions", data: years.map((r) => r.n) }])],
    tables: [] };
};
