const User = require("../models/User");
const School = require("../models/School");
const { hash, verify } = require("../utils/security");

const USERNAME_RE = /^[A-Za-z0-9_.@-]{3,40}$/;

exports.loginPage = (req, res) => res.render("pages/login", {
  title: "Connexion", err: req.query.err,
  form: { action: "/login", submit: "Se connecter", fields: [{ name: "username", label: "Identifiant" }, { name: "password", label: "Mot de passe", type: "password" }] },
});

exports.login = (req, res) => {
  const u = User.findByUsername(String(req.body.username || "").trim());
  if (u && verify(String(req.body.password || ""), u.password)) { req.session.uid = u.id; return res.redirect("/"); }
  res.redirect("/login?err=1");
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect("/login"));

exports.signupPage = (req, res) => res.render("pages/signup", {
  title: "Créer mon école", err: req.query.err,
  form: { action: "/signup", submit: "Créer mon école", fields: [
    { name: "school_name", label: "Nom de l'établissement" }, { name: "city", label: "Ville", required: false },
    { name: "capacity", label: "Capacité d'accueil (élèves)", type: "number", value: 300 },
    { name: "first_name", label: "Votre prénom" }, { name: "last_name", label: "Votre nom" },
    { name: "username", label: "Identifiant de connexion" }, { name: "password", label: "Mot de passe (6 caractères minimum)", type: "password" }] },
});

exports.signup = (req, res) => {
  const b = req.body, username = String(b.username || "").trim();
  const back = (m) => res.redirect("/signup?err=" + encodeURIComponent(m));
  if (!b.school_name || !username || !b.first_name || !b.last_name) return back("Tous les champs obligatoires doivent être remplis.");
  if (!USERNAME_RE.test(username)) return back("Identifiant invalide (3 à 40 caractères : lettres, chiffres, _ . - @).");
  if (String(b.password || "").length < 6) return back("Mot de passe trop court (6 caractères minimum).");
  if (User.findByUsername(username)) return back("Cet identifiant est déjà utilisé.");
  const schoolId = School.create({ name: b.school_name.trim(), city: (b.city || "").trim(), capacity: parseInt(b.capacity) || 300 });
  req.session.uid = User.create({ username, password: hash(b.password), first_name: b.first_name.trim(), last_name: b.last_name.trim(), role: "ADMIN", school_id: schoolId });
  req.flash("École créée ! Ajoutez maintenant vos classes, matières et utilisateurs.");
  res.redirect("/classes");
};
