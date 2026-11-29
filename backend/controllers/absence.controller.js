const Absence = require("../models/Absence");
const Student = require("../models/Student");

exports.list = (req, res) => {
  const sid = req.user.school_id;
  res.render("pages/list", {
    title: "Absences et retards",
    form: { action: "/absences", fields: [
      { name: "student_id", label: "Élève", options: Student.options(sid).map((s) => [s.id, s.n]) },
      { name: "date", label: "Date", type: "date" },
      { name: "is_late", label: "Type", options: [["0", "Absence"], ["1", "Retard"]] },
      { name: "justified", label: "Justifiée", options: [["0", "Non"], ["1", "Oui"]] }] },
    headers: ["Date", "Élève", "Type", "Justifiée"],
    rows: Absence.recent(sid).map((a) => [a.date, a.n, a.is_late ? "Retard" : "Absence", a.justified ? "Oui" : "Non"]),
  });
};

exports.create = (req, res) => {
  const b = req.body;
  if (Student.findInSchool(b.student_id, req.user.school_id) && b.date) {
    Absence.create({ student_id: b.student_id, date: b.date, is_late: b.is_late === "1" ? 1 : 0, justified: b.justified === "1" ? 1 : 0 });
    req.flash("Enregistré.");
  }
  res.redirect("/absences");
};
