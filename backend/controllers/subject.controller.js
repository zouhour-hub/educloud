const Subject = require("../models/Subject");
const User = require("../models/User");

exports.list = (req, res) => {
  const sid = req.user.school_id;
  res.render("pages/list", {
    title: "Matières",
    form: { action: "/subjects/new", submit: "Ajouter la matière", fields: [
      { name: "name", label: "Matière" }, { name: "coef", label: "Coefficient", type: "number", value: 1 },
      { name: "teacher_id", label: "Enseignant", options: [["", "— aucun —"], ...User.namesByRole(sid, "TEACHER").map((t) => [t.id, t.n])] }] },
    headers: ["Matière", "Coefficient", "Enseignant"],
    rows: Subject.listWithTeacher(sid).map((r) => [r.name, r.coef, r.t || "-"]),
  });
};

exports.create = (req, res) => {
  const b = req.body, sid = req.user.school_id;
  const teacher = b.teacher_id ? User.findInSchoolWithRole(b.teacher_id, sid, "TEACHER") : null;
  if (b.name) {
    Subject.create({ school_id: sid, name: b.name.trim(), coef: parseInt(b.coef) || 1, teacher_id: teacher ? teacher.id : null });
    req.flash("Matière ajoutée.");
  }
  res.redirect("/subjects");
};
