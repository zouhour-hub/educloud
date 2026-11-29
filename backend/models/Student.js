const db = require("../config/database");

module.exports = {
  search: (sid, q) => db.prepare("SELECT s.*, c.name cname FROM students s LEFT JOIN classrooms c ON c.id=s.classroom_id WHERE s.school_id=? AND (s.first_name LIKE ? OR s.last_name LIKE ?) ORDER BY s.last_name LIMIT 300").all(sid, q, q),
  options: (sid, activeOnly = true) => db.prepare(`SELECT id, first_name||' '||last_name n FROM students WHERE school_id=? ${activeOnly ? "AND left_school=0" : ""} ORDER BY last_name`).all(sid),
  findWithClass: (id) => db.prepare("SELECT s.*, c.name cname FROM students s LEFT JOIN classrooms c ON c.id=s.classroom_id WHERE s.id=?").get(id),
  findInSchool: (id, sid) => db.prepare("SELECT id FROM students WHERE id=? AND school_id=?").get(id, sid),
  listByClass: (sid, cid) => db.prepare("SELECT * FROM students WHERE school_id=? AND classroom_id=? AND left_school=0 ORDER BY last_name").all(sid, cid),
  firstOfParent: (parentId) => db.prepare("SELECT id FROM students WHERE parent_id=?").get(parentId),
  firstOfUser: (userId) => db.prepare("SELECT id FROM students WHERE user_id=?").get(userId),
  childrenOfParent: (parentId) => db.prepare("SELECT id, first_name||' '||last_name n FROM students WHERE parent_id=?").all(parentId),
  classroomIdsOfParent: (parentId) => db.prepare("SELECT classroom_id i FROM students WHERE parent_id=?").all(parentId).map((x) => x.i),
  classroomIdsOfUser: (userId) => db.prepare("SELECT classroom_id i FROM students WHERE user_id=?").all(userId).map((x) => x.i),
  create: (s) => db.prepare("INSERT INTO students(school_id,classroom_id,parent_id,first_name,last_name,region,enrolled_year,annual_fee) VALUES(?,?,?,?,?,?,?,?)")
    .run(s.school_id, s.classroom_id, s.parent_id, s.first_name, s.last_name, s.region, s.enrolled_year, s.annual_fee),
  linkParent: (studentId, parentId) => db.prepare("UPDATE students SET parent_id=? WHERE id=?").run(parentId, studentId),
  linkUser: (studentId, userId) => db.prepare("UPDATE students SET user_id=? WHERE id=? AND user_id IS NULL").run(userId, studentId),
};
