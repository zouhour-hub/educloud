const Classroom = require("../models/Classroom");

exports.list = (req, res) => {
  const rows = Classroom.listWithCounts(req.user.school_id).map((c) => [c.name, c.level, c.n, c.capacity, Math.round((100 * c.n) / c.capacity) + " %"]);
  res.render("pages/list", {
    title: "Classes", headers: ["Classe", "Niveau", "Effectif", "Capacité", "Remplissage"], rows,
    form: req.user.role === "ADMIN" ? { action: "/classes/new", submit: "Ajouter la classe", fields: [
      { name: "name", label: "Nom de la classe (ex : 7ème A)" }, { name: "level", label: "Niveau (ex : 7ème)" }, { name: "capacity", label: "Capacité", type: "number", value: 30 }] } : null,
  });
};

exports.create = (req, res) => {
  const b = req.body;
  if (b.name && b.level) {
    Classroom.create({ school_id: req.user.school_id, name: b.name.trim(), level: b.level.trim(), capacity: parseInt(b.capacity) || 30 });
    req.flash("Classe ajoutée.");
  }
  res.redirect("/classes");
};
