const db = require("../config/database");

module.exports = {
  sentBy: (userId, limit = 50) => db.prepare("SELECT m.*, u.first_name||' '||u.last_name n FROM messages m JOIN users u ON u.id=m.recipient_id WHERE m.sender_id=? ORDER BY m.id DESC LIMIT ?").all(userId, limit),
  inbox: (userId) => db.prepare("SELECT m.*, u.first_name||' '||u.last_name n FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.recipient_id=? ORDER BY m.id DESC").all(userId),
  markAllRead: (userId) => db.prepare("UPDATE messages SET is_read=1 WHERE recipient_id=?").run(userId),
  create: ({ school_id, sender_id, recipient_id, subject, body, created_at }) =>
    db.prepare("INSERT INTO messages(school_id,sender_id,recipient_id,subject,body,created_at) VALUES(?,?,?,?,?,?)").run(school_id, sender_id, recipient_id, subject, body, created_at),
};
