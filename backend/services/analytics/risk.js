const db = require("../../config/database");
const { sum, mean, num, forecast, corr, chart } = require("../../utils/stats");
const studentRows = require("./studentStats");

module.exports = (sid) => {
  const res = studentRows(sid).map((r) => {
    let score = 0; const why = [];
    const drop = r.t1 !== null && r.t3 !== null ? r.t1 - r.t3 : 0;
    if (r.avg !== null && r.avg < 10) { score += 40; why.push("moyenne < 10"); }
    if (drop >= 2) { score += 20; why.push(`baisse de ${drop.toFixed(1)} pts`); }
    if (r.abs >= 5) { score += 25; why.push(`${r.abs} absences`); }
    if (r.unpaid > 0.5) { score += 15; why.push("impayés > 50 %"); }
    return { r, score, why, drop };
  }).sort((a, b) => b.score - a.score);
  const high = res.filter((x) => x.score >= 60), mid = res.filter((x) => x.score >= 30 && x.score < 60);
  const level = (s) => (s >= 60 ? "ÉLEVÉ" : s >= 30 ? "Moyen" : "Faible");
  return { title: "Alertes précoces (Early Warning System)",
    alerts: high.slice(0, 10).map((x) => `${x.r.name} (${x.r.cls}) : ${x.why.join(", ")} — intervention conseillée.`),
    kpis: [["Risque élevé", high.length], ["Risque moyen", mid.length], ["Absences + baisse des notes", res.filter((x) => x.r.abs >= 5 && x.drop >= 2).length],
      ["Risque d'abandon", res.filter((x) => x.r.abs >= 5 && (x.r.avg ?? 20) < 10).length], ["Risque d'impayés", res.filter((x) => x.r.unpaid > 0.5).length]],
    charts: [chart("c1", "doughnut", "Répartition des niveaux de risque", ["Élevé", "Moyen", "Faible"], [{ label: "Élèves", data: [high.length, mid.length, res.length - high.length - mid.length] }])],
    tables: [{ title: "Élèves classés par score de risque", headers: ["Élève", "Classe", "Score", "Niveau", "Facteurs"],
      rows: res.filter((x) => x.score >= 30).slice(0, 40).map((x) => [x.r.name, x.r.cls, x.score, level(x.score), x.why.join(", ")]) }] };
};
