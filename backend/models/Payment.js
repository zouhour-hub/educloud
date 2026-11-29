const db = require("../config/database");

module.exports = {
  recent: (sid, limit = 100) => db.prepare("SELECT p.*, s.first_name||' '||s.last_name n FROM payments p JOIN students s ON s.id=p.student_id WHERE p.school_id=? ORDER BY p.paid_on DESC, p.id DESC LIMIT ?").all(sid, limit),
  create: ({ school_id, student_id, amount, paid_on }) =>
    db.prepare("INSERT INTO payments(school_id,student_id,amount,paid_on) VALUES(?,?,?,?)").run(school_id, student_id, amount, paid_on),
};
