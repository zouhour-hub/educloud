const Classroom = require("../models/Classroom");
const Student = require("../models/Student");
const Timetable = require("../models/Timetable");

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];

exports.show = (req, res) => {
  const u = req.user;
  let classes = Classroom.options(u.school_id);
  if (u.role === "STUDENT") { const ids = Student.classroomIdsOfUser(u.id); classes = classes.filter((c) => ids.includes(c.id)); }
  if (u.role === "PARENT") { const ids = Student.classroomIdsOfParent(u.id); classes = classes.filter((c) => ids.includes(c.id)); }
  const wanted = Number(req.query.classroom);
  const cid = wanted && classes.find((c) => c.id === wanted) ? wanted : classes[0]?.id;
  const rows = cid ? Timetable.forClass(cid, u.school_id).map((t) => [DAYS[t.weekday], `${t.start}-${t.end}`, t.sname, t.tname || "-", t.room]) : [];
  res.render("pages/list", {
    title: "Emploi du temps", headers: ["Jour", "Horaire", "Matière", "Enseignant", "Salle"], rows,
    selector: { name: "classroom", value: cid, options: classes.map((c) => [c.id, c.name]) },
  });
};
