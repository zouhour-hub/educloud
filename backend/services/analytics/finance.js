const db = require("../../config/database");
const { sum, mean, num, forecast, corr, chart } = require("../../utils/stats");
const studentRows = require("./studentStats");

module.exports = (sid) => {
  const expected = db.prepare("SELECT COALESCE(SUM(annual_fee),0) t FROM students WHERE school_id=?").get(sid).t;
  const collected = db.prepare("SELECT COALESCE(SUM(amount),0) t FROM payments WHERE school_id=?").get(sid).t;
  const monthly = db.prepare("SELECT substr(paid_on,1,7) m, SUM(amount) t FROM payments WHERE school_id=? GROUP BY m ORDER BY m").all(sid);
  const labels = monthly.map((r) => r.m), values = monthly.map((r) => r.t);
  const fc = forecast(values, 3);
  let [y, m] = labels.length ? labels[labels.length - 1].split("-").map(Number) : [2026, 1];
  const fl = [0, 1, 2].map(() => { m++; if (m > 12) { m = 1; y++; } return `${y}-${String(m).padStart(2, "0")} (prév.)`; });
  const late = studentRows(sid).filter((r) => r.unpaid > 0.5).sort((a, b) => b.fee - b.paid - (a.fee - a.paid));
  const parents = {};
  db.prepare("SELECT id, first_name||' '||last_name n FROM users WHERE school_id=? AND role='PARENT'").all(sid).forEach((p) => (parents[p.id] = p.n));
  return { title: "Dashboard financier", alerts: [],
    kpis: [["Frais attendus", Math.round(expected) + " TND"], ["Encaissé", Math.round(collected) + " TND"], ["Reste à payer", Math.round(expected - collected) + " TND"], ["Taux de recouvrement", num(expected ? (100 * collected) / expected : 0, 1) + " %"]],
    charts: [chart("c1", "bar", "Recettes mensuelles + prévision (régression linéaire)", [...labels, ...fl], [{ label: "Recettes réelles", data: [...values, null, null, null] }, { label: "Prévision", data: [...values.map(() => null), ...fc.map(Math.round)] }]),
      chart("c2", "doughnut", "Encaissé vs reste à payer", ["Encaissé", "Reste"], [{ label: "TND", data: [Math.round(collected), Math.round(Math.max(0, expected - collected))] }])],
    tables: [{ title: "Parents en retard de paiement (moins de 50 % réglé)", headers: ["Élève", "Classe", "Parent", "Payé", "Reste dû"],
      rows: late.slice(0, 30).map((r) => [r.name, r.cls, parents[r.s.parent_id] || "-", Math.round(r.paid), Math.round(r.fee - r.paid)]) }] };
};
