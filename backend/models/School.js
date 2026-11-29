const db = require("../config/database");

module.exports = {
  findById: (id) => db.prepare("SELECT * FROM schools WHERE id=?").get(id),
  create: ({ name, city, capacity }) =>
    Number(db.prepare("INSERT INTO schools(name,city,capacity) VALUES(?,?,?)").run(name, city, capacity).lastInsertRowid),
};
