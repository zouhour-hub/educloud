const Student = require("../models/Student");

// Page d'accueil : redirige chaque profil vers sa page principale
exports.home = (req, res) => {
  const { role, id } = req.user;
  if (role === "ADMIN" || role === "DIRECTOR") return res.redirect("/bi/general");
  if (role === "TEACHER") return res.redirect("/grades");
  if (role === "ACCOUNTANT") return res.redirect("/payments");
  const child = role === "PARENT" ? Student.firstOfParent(id) : Student.firstOfUser(id);
  if (child) return res.redirect("/bulletin/" + child.id);
  res.render("pages/message", { title: "Bienvenue", text: "Aucun élève n'est lié à votre compte." });
};
