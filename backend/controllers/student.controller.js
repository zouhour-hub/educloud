const Student = require("../models/Student");
const Classroom = require("../models/Classroom");
const User = require("../models/User");
const { raw } = require("../utils/html");

const fields = (sid) => [
  { name: "first_name", label: "Prénom" }, { name: "last_name", label: "Nom" }, { name: "region", label: "Région d'origine", required: false },
  { name: "classroom_id", label: "Classe", options: Classroom.options(sid).map((c) => [c.id, c.name]) },
  { name: "parent_id", label: "Parent", options: [["", "— aucun —"], ...User.namesByRole(sid, "PARENT").map((p) => [p.id, p.n])] },
  { name: "enrolled_year", label: "Année d'inscription", type: "number", value: 2026 },
  { name: "annual_fee", label: "Frais annuels (TND)", type: "number", value: 1200 },
];

exports.list = (req, res) => {
  const q = req.query.q || "";
  const rows = Student.search(req.user.school_id, `%${q}%`).map((s) => [
    s.last_name, s.first_name, s.cname || "-", s.region || "-", s.left_school ? "Parti" : "Actif",
    raw(`<a href="/bulletin/${s.id}">Bulletin</a>`)]);
  res.render("pages/list", {
    title: "Élèves", search: true, q,
    actions: req.user.role === "ADMIN" ? [{ href: "/students/new", label: "+ Nouvel élève" }] : [],
    headers: ["Nom", "Prénom", "Classe", "Région", "Statut", ""], rows,
  });
};

exports.newPage = (req, res) => res.render("pages/list", { title: "Nouvel élève", form: { action: "/students/new", fields: fields(req.user.school_id) } });

exports.create = (req, res) => {
  const sid = req.user.school_id, b = req.body;
  const cls = Classroom.find(b.classroom_id, sid);
  const parent = b.parent_id ? User.findInSchoolWithRole(b.parent_id, sid, "PARENT") : null;
  if (!cls) return res.redirect("/students/new");
  Student.create({ school_id: sid, classroom_id: cls.id, parent_id: parent ? parent.id : null, first_name: b.first_name, last_name: b.last_name,
    region: b.region || "", enrolled_year: Number(b.enrolled_year) || 2026, annual_fee: Number(b.annual_fee) || 1200 });
  req.flash("Élève ajouté.");
  res.redirect("/students");
};
