const analytics = require("../services/analytics");

const TABS = [["general", "Général", "general"], ["finance", "Financier", "finance"], ["pedago", "Pédagogique", "pedagogie"],
  ["absences", "Absences", "absences"], ["risk", "Alertes (Early Warning)", "alertes"], ["strategic", "Stratégique", "strategie"]];

exports.show = (key) => (req, res) => {
  const d = analytics[key](req.user.school_id, req.query);
  res.render("pages/dashboard", {
    ...d,
    subnav: TABS.map(([k, label, url]) => ({ href: "/bi/" + url, label, on: k === key })),
    isStrategic: key === "strategic",
    chartsJson: JSON.stringify(d.charts).replace(/</g, "\\u003c"),
  });
};
exports.TABS = TABS;
