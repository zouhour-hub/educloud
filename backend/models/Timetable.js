const db = require("../config/database");

module.exports = {
  forClass: (cid, sid) => db.prepare("SELECT t.*, s.name sname, u.first_name||' '||u.last_name tname FROM timetable t JOIN subjects s ON s.id=t.subject_id LEFT JOIN users u ON u.id=s.teacher_id WHERE t.classroom_id=? AND t.school_id=? ORDER BY weekday, start").all(cid, sid),
};
