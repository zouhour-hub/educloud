// Charge l'utilisateur connecté, gère les messages flash et protège les routes par rôle
const User = require("../models/User");
const { NAV } = require("../config/roles");

function attachUser(req, res, next) {
  req.user = req.session.uid ? User.findById(req.session.uid) : null;
  res.locals.user = req.user;
  res.locals.nav = req.user ? NAV[req.user.role] : [];
  res.locals.flash = req.session.flash || null;
  req.session.flash = null;
  req.flash = (message) => { req.session.flash = message; };
  next();
}

// need("ADMIN", "DIRECTOR") : seuls ces rôles peuvent accéder à la route
const need = (...roles) => (req, res, next) => {
  if (!req.user) return res.redirect("/login");
  if (!roles.includes(req.user.role)) {
    return res.status(403).render("pages/message", { title: "Accès refusé", text: "Votre profil n'a pas les droits nécessaires pour cette page." });
  }
  next();
};

module.exports = { attachUser, need };
