const Classroom = require("../models/Classroom");
const Subject = require("../models/Subject");
const Student = require("../models/Student");
const Grade = require("../models/Grade");
const Absence = require("../models/Absence");
const { STAFF } = require("../config/roles");
const { raw } = require("../utils/html");

exports.entryPage = (req, res) => {
  const u = req.user, { classroom: cid, subject: sid } = req.query, term = req.query.term || "1";
  const subjects = Subject.listByTeacher(u.school_id, u.id);
  let students = [];
  if (cid && sid && subjects.find((s) => s.id === Number(sid))) {
    const existing = {};
    Grade.forSubjectTerm(sid, term).forEach((r) => (existing[r.i] = r.v));
    students = Student.listByClass(u.school_id, cid).map((s) => ({ id: s.id, name: `${s.last_name} ${s.first_name}`, value: existing[s.id] ?? "" }));
  }
  res.render("pages/grades", { title: "Saisie des notes", classrooms: Classroom.options(u.school_id), subjects, cid, sid, term, students });
};

exports.save = (req, res) => {
  const u = req.user, { classroom: cid, subject: sid, term } = req.query;
  if (Subject.findForTeacher(sid, u.id, u.school_id) && [1, 2, 3].includes(Number(term))) {
    for (const s of Student.listByClass(u.school_id, cid)) {
      const v = parseFloat(String(req.body["g_" + s.id] ?? "").replace(",", "."));
      if (!isNaN(v) && v >= 0 && v <= 20) Grade.upsert(s.id, sid, term, v);
    }
    req.flash("Notes enregistrées.");
  }
  res.redirect(`/grades?classroom=${cid}&subject=${sid}&term=${term}`);
};

exports.bulletin = (req, res) => {
  const u = req.user, s = Student.findWithClass(req.params.id);
  const allowed = s && s.school_id === u.school_id &&
    (STAFF.includes(u.role) || (u.role === "PARENT" && s.parent_id === u.id) || (u.role === "STUDENT" && s.user_id === u.id));
  if (!allowed) return res.status(403).render("pages/message", { title: "Accès refusé", text: "Vous ne pouvez pas consulter ce bulletin." });

  const subjects = Subject.listBySchool(s.school_id), g = {};
  Grade.forStudent(s.id).forEach((r) => (g[r.sid + "-" + r.t] = r.v));
  const totals = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
  const f = (v) => (v === undefined || v === null ? "-" : Number(v).toFixed(2));
  const rows = subjects.map((sub) => {
    const vals = [1, 2, 3].map((t) => g[sub.id + "-" + t]);
    vals.forEach((v, i) => { if (v !== undefined) { totals[i + 1][0] += v * sub.coef; totals[i + 1][1] += sub.coef; } });
    const got = vals.filter((v) => v !== undefined);
    return [sub.name, sub.coef, ...vals.map(f), raw(`<b>${got.length ? (got.reduce((a, b) => a + b, 0) / got.length).toFixed(2) : "-"}</b>`)];
  });
  rows.push([raw("<b>Moyenne générale</b>"), "", ...[1, 2, 3].map((t) => raw(`<b>${totals[t][1] ? (totals[t][0] / totals[t][1]).toFixed(2) : "-"}</b>`)), ""]);

  const siblings = u.role === "PARENT" ? Student.childrenOfParent(u.id) : [];
  res.render("pages/list", {
    title: `Bulletin – ${s.first_name} ${s.last_name}`,
    intro: `Classe : ${s.cname || "-"} · Absences : ${Absence.countForStudent(s.id, 0)} · Retards : ${Absence.countForStudent(s.id, 1)}`,
    subnav: siblings.length > 1 ? siblings.map((c) => ({ href: "/bulletin/" + c.id, label: c.n })) : [],
    headers: ["Matière", "Coef", "T1", "T2", "T3", "Moyenne"], rows,
  });
};
