const Payment = require("../models/Payment");
const Student = require("../models/Student");

exports.list = (req, res) => {
  const sid = req.user.school_id;
  res.render("pages/list", {
    title: "Paiements",
    form: req.user.role === "DIRECTOR" ? null : { action: "/payments", fields: [
      { name: "student_id", label: "Élève", options: Student.options(sid, false).map((s) => [s.id, s.n]) },
      { name: "amount", label: "Montant (TND)", type: "number", step: "0.01" },
      { name: "paid_on", label: "Date", type: "date" }] },
    headers: ["Date", "Élève", "Montant"],
    rows: Payment.recent(sid).map((p) => [p.paid_on, p.n, p.amount + " TND"]),
  });
};

exports.create = (req, res) => {
  const b = req.body, amount = parseFloat(b.amount);
  if (Student.findInSchool(b.student_id, req.user.school_id) && amount > 0 && b.paid_on) {
    Payment.create({ school_id: req.user.school_id, student_id: b.student_id, amount, paid_on: b.paid_on });
    req.flash("Paiement enregistré.");
  }
  res.redirect("/payments");
};
