const db = require("../config/database");

module.exports = {
  forStudent: (studentId) => db.prepare("SELECT subject_id sid, term t, value v FROM grades WHERE student_id=?").all(studentId),
  forSubjectTerm: (subjectId, term) => db.prepare("SELECT student_id i, value v FROM grades WHERE subject_id=? AND term=?").all(subjectId, term),
  upsert: (studentId, subjectId, term, value) =>
    db.prepare("INSERT INTO grades(student_id,subject_id,term,value) VALUES(?,?,?,?) ON CONFLICT(student_id,subject_id,term) DO UPDATE SET value=excluded.value").run(studentId, subjectId, term, value),
};
