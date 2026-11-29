const db = require("../config/database");

module.exports = {
  recent: (sid, limit = 100) => db.prepare("SELECT a.*, s.first_name||' '||s.last_name n FROM absences a JOIN students s ON s.id=a.student_id WHERE s.school_id=? ORDER BY a.date DESC LIMIT ?").all(sid, limit),
  create: ({ student_id, date, is_late, justified }) =>
    db.prepare("INSERT INTO absences(student_id,date,is_late,justified) VALUES(?,?,?,?)").run(student_id, date, is_late, justified),
  countForStudent: (studentId, isLate) => db.prepare("SELECT COUNT(*) n FROM absences WHERE student_id=? AND is_late=?").get(studentId, isLate).n,
};
