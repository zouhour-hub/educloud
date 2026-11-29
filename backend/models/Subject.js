const db = require("../config/database");

module.exports = {
  listBySchool: (sid) => db.prepare("SELECT * FROM subjects WHERE school_id=?").all(sid),
  listByTeacher: (sid, teacherId) => db.prepare("SELECT id, name FROM subjects WHERE school_id=? AND teacher_id=?").all(sid, teacherId),
  listWithTeacher: (sid) => db.prepare("SELECT s.*, u.first_name||' '||u.last_name t FROM subjects s LEFT JOIN users u ON u.id=s.teacher_id WHERE s.school_id=?").all(sid),
  findForTeacher: (id, teacherId, sid) => db.prepare("SELECT id FROM subjects WHERE id=? AND teacher_id=? AND school_id=?").get(id, teacherId, sid),
  create: ({ school_id, name, coef, teacher_id }) =>
    db.prepare("INSERT INTO subjects(school_id,name,coef,teacher_id) VALUES(?,?,?,?)").run(school_id, name, coef, teacher_id),
};
