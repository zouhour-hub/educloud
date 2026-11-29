const db = require("../config/database");

module.exports = {
  findById: (id) => db.prepare("SELECT u.*, s.name school_name FROM users u LEFT JOIN schools s ON s.id=u.school_id WHERE u.id=?").get(id),
  findByUsername: (username) => db.prepare("SELECT * FROM users WHERE username=?").get(username),
  create: ({ username, password, first_name, last_name, role, school_id }) =>
    Number(db.prepare("INSERT INTO users(username,password,first_name,last_name,role,school_id) VALUES(?,?,?,?,?,?)").run(username, password, first_name, last_name, role, school_id).lastInsertRowid),
  listBySchool: (sid) => db.prepare("SELECT * FROM users WHERE school_id=? ORDER BY role, last_name").all(sid),
  namesByRole: (sid, role) => db.prepare("SELECT id, first_name||' '||last_name n FROM users WHERE school_id=? AND role=? ORDER BY last_name").all(sid, role),
  findInSchoolWithRole: (id, sid, role) => db.prepare("SELECT id FROM users WHERE id=? AND school_id=? AND role=?").get(id, sid, role),
};
