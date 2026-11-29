// Statistiques par élève (moyenne, absences, impayés), utilisées par plusieurs tableaux de bord
const db = require("../../config/database");

function studentRows(sid) {
  const students = db.prepare("SELECT s.*, c.name cname FROM students s LEFT JOIN classrooms c ON c.id=s.classroom_id WHERE s.school_id=? AND s.left_school=0").all(sid);
  const avg = {}, term = {}, abs = {}, paid = {};
  db.prepare("SELECT student_id i, AVG(value) a FROM grades GROUP BY student_id").all().forEach((r) => (avg[r.i] = r.a));
  db.prepare("SELECT student_id i, term t, AVG(value) a FROM grades GROUP BY student_id, term").all().forEach((r) => (term[r.i + "-" + r.t] = r.a));
  db.prepare("SELECT student_id i, COUNT(*) n FROM absences WHERE is_late=0 GROUP BY student_id").all().forEach((r) => (abs[r.i] = r.n));
  db.prepare("SELECT student_id i, SUM(amount) t FROM payments WHERE school_id=? GROUP BY student_id").all(sid).forEach((r) => (paid[r.i] = r.t));
  return students.map((s) => {
    const p = paid[s.id] || 0;
    return { s, name: `${s.first_name} ${s.last_name}`, cls: s.cname || "-", avg: avg[s.id] ?? null, abs: abs[s.id] || 0,
      t1: term[s.id + "-1"] ?? null, t3: term[s.id + "-3"] ?? null, paid: p, fee: s.annual_fee,
      unpaid: s.annual_fee ? 1 - Math.min(1, p / s.annual_fee) : 0 };
  });
}

module.exports = studentRows;
