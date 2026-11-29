const Message = require("../models/Message");
const User = require("../models/User");

exports.sendPage = (req, res) => {
  const parents = User.namesByRole(req.user.school_id, "PARENT").map((p) => [p.id, p.n]);
  res.render("pages/list", {
    title: "Envoyer un message aux parents",
    form: { action: "/messages/send", submit: "Envoyer", fields: [
      { name: "recipient_id", label: "Parent destinataire", options: parents },
      { name: "subject", label: "Objet" }, { name: "body", label: "Message", type: "textarea" }] },
    headers: ["Date", "Parent", "Objet", "Statut"],
    rows: Message.sentBy(req.user.id).map((m) => [m.created_at, m.n, m.subject, m.is_read ? "Lu" : "Non lu"]),
  });
};

exports.send = (req, res) => {
  const b = req.body;
  if (User.findInSchoolWithRole(b.recipient_id, req.user.school_id, "PARENT") && b.subject && b.body) {
    Message.create({ school_id: req.user.school_id, sender_id: req.user.id, recipient_id: b.recipient_id, subject: b.subject, body: b.body, created_at: new Date().toISOString().slice(0, 10) });
    req.flash("Message envoyé.");
  }
  res.redirect("/messages/send");
};

exports.inbox = (req, res) => {
  const messages = Message.inbox(req.user.id);
  Message.markAllRead(req.user.id);
  res.render("pages/inbox", { title: "Messages de l'établissement", messages });
};
