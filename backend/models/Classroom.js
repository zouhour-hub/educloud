const db = require("../config/database");

module.exports = {
  options: (sid) => db.prepare("SELECT id, name FROM classrooms WHERE school_id=? ORDER BY name").all(sid),
  find: (id, sid) => db.prepare("SELECT id FROM classrooms WHERE id=? AND school_id=?").get(id, sid),
  listWithCounts: (sid) => db.prepare("SELECT c.*, (SELECT COUNT(*) FROM students s WHERE s.classroom_id=c.id AND s.left_school=0) n FROM classrooms c WHERE school_id=? ORDER BY name").all(sid),
  create: ({ school_id, name, level, capacity }) =>
    db.prepare("INSERT INTO classrooms(school_id,name,level,capacity) VALUES(?,?,?,?)").run(school_id, name, level, capacity),
};
