const User = require("../models/User");
const Student = require("../models/Student");
const { hash } = require("../utils/security");
const { ROLE_NAMES } = require("../config/roles");

const USERNAME_RE = /^[A-Za-z0-9_.@-]{3,40}$/;
const ROLES = ["PARENT", "TEACHER", "ACCOUNTANT", "DIRECTOR", "STUDENT", "ADMIN"];

exports.list = (req, res) => {
  const sid = req.user.school_id;
  res.render("pages/list", {
    title: "Utilisateurs",
    form: { action: "/users/new", submit: "Créer le compte", fields: [
      { name: "first_name", label: "Prénom" }, { name: "last_name", label: "Nom" },
      { name: "username", label: "Identifiant de connexion" }, { name: "password", label: "Mot de passe temporaire", type: "password" },
      { name: "role", label: "Profil", options: ROLES.map((r) => [r, ROLE_NAMES[r]]) },
      { name: "student_id", label: "Lier à un élève (pour un parent ou un élève)", options: [["", "— aucun —"], ...Student.options(sid).map((s) => [s.id, s.n])] }] },
    headers: ["Nom", "Identifiant", "Profil"],
    rows: User.listBySchool(sid).map((u) => [`${u.first_name} ${u.last_name}`, u.username, ROLE_NAMES[u.role]]),
  });
};

exports.create = (req, res) => {
  const b = req.body, sid = req.user.school_id, username = String(b.username || "").trim();
  const valid = ROLES.includes(b.role) && b.first_name && b.last_name && USERNAME_RE.test(username) &&
    String(b.password || "").length >= 6 && !User.findByUsername(username);
  if (!valid) {
    req.flash("Création impossible : vérifiez les champs (identifiant unique, mot de passe de 6 caractères minimum).");
    return res.redirect("/users");
  }
  const uid = User.create({ username, password: hash(b.password), first_name: b.first_name.trim(), last_name: b.last_name.trim(), role: b.role, school_id: sid });
  if (b.student_id && Student.findInSchool(b.student_id, sid)) {
    if (b.role === "PARENT") Student.linkParent(b.student_id, uid);
    if (b.role === "STUDENT") Student.linkUser(b.student_id, uid);
  }
  req.flash(`Compte « ${username} » créé.`);
  res.redirect("/users");
};
