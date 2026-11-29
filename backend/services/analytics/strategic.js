const db = require("../../config/database");
const { sum, mean, num, forecast, corr, chart } = require("../../utils/stats");
const studentRows = require("./studentStats");

module.exports = (sid, query) => {
  let growth = parseFloat(query.growth); if (isNaN(growth)) growth = 5;
  const school = db.prepare("SELECT * FROM schools WHERE id=?").get(sid);
  const years = db.prepare("SELECT enrolled_year y, COUNT(*) n FROM students WHERE school_id=? GROUP BY y ORDER BY y").all(sid);
  const counts = years.map((r) => r.n), nextNew = Math.round(forecast(counts, 1)[0]);
  const active = db.prepare("SELECT COUNT(*) n FROM students WHERE school_id=? AND left_school=0").get(sid).n;
  const left = db.prepare("SELECT COUNT(*) n FROM students WHERE school_id=? AND left_school=1").get(sid).n;
  const retention = active + left ? (100 * active) / (active + left) : 0;
  const projected = Math.round(active * (1 + growth / 100));
  const teachers = db.prepare("SELECT COUNT(*) n FROM users WHERE school_id=? AND role='TEACHER'").get(sid).n;
  const classes = db.prepare("SELECT COUNT(*) n FROM classrooms WHERE school_id=?").get(sid).n;
  const needT = Math.ceil(projected / 20), needC = Math.ceil(projected / 30);
  const avgFee = db.prepare("SELECT COALESCE(AVG(annual_fee),0) a FROM students WHERE school_id=?").get(sid).a;
  const revenue = projected * avgFee, expenses = needT * 1500 * 12 * 1.2;
  const cohort = db.prepare("SELECT s.enrolled_year y, AVG(g.value) a FROM grades g JOIN students s ON s.id=g.student_id WHERE s.school_id=? GROUP BY y ORDER BY y").all(sid);
  const reco = [];
  if (needT > teachers) reco.push(`Recruter environ ${needT - teachers} enseignant(s) pour l'effectif projeté.`);
  if (needC > classes) reco.push(`Prévoir ${needC - classes} salle(s)/classe(s) supplémentaire(s).`);
  if (projected > school.capacity) reco.push("L'effectif projeté dépasse la capacité d'accueil : extension ou inscriptions limitées.");
  if (retention < 95) reco.push(`Taux de rétention de ${retention.toFixed(0)} % : lancer un plan de fidélisation.`);
  const exp = db.prepare("SELECT COALESCE(SUM(annual_fee),0) t FROM students WHERE school_id=?").get(sid).t;
  const paid = db.prepare("SELECT COALESCE(SUM(amount),0) t FROM payments WHERE school_id=?").get(sid).t;
  if (exp && paid / exp < 0.8) reco.push("Recouvrement inférieur à 80 % : relancer les parents en retard (dashboard financier).");
  reco.push("Consulter le dashboard « Alertes » pour organiser un soutien ciblé des élèves à risque.");
  return { title: "Dashboard stratégique – aide à la décision", alerts: [], growth,
    kpis: [["Nouvelles inscriptions prévues", nextNew], ["Élèves actifs", active], [`Effectif projeté (${growth >= 0 ? "+" : ""}${growth} %)`, projected], ["Taux de rétention", retention.toFixed(1) + " %"],
      ["Recettes projetées", Math.round(revenue) + " TND"], ["Dépenses projetées (hyp.)", Math.round(expenses) + " TND"]],
    charts: [chart("c1", "line", "Inscriptions par année + prévision", [...years.map((r) => String(r.y)), "prévision"], [{ label: "Inscriptions", data: [...counts, nextNew] }]),
      chart("c2", "bar", "Moyenne des notes par cohorte d'inscription", cohort.map((r) => String(r.y)), [{ label: "Moyenne", data: cohort.map((r) => +r.a.toFixed(2)) }])],
    tables: [{ title: "Besoins estimés (hypothèses : 1 enseignant / 20 élèves, 30 élèves / salle)", headers: ["Ressource", "Actuel", "Besoin projeté", "Écart"], rows: [["Enseignants", teachers, needT, needT - teachers], ["Salles / classes", classes, needC, needC - classes]] },
      { title: "Simulation de scénarios d'effectifs", headers: ["Croissance", "Effectif", "Enseignants requis", "Classes requises"],
        rows: [-10, 0, 5, 10, 20].map((g) => { const n = Math.round(active * (1 + g / 100)); return [`${g > 0 ? "+" : ""}${g} %`, n, Math.ceil(n / 20), Math.ceil(n / 30)]; }) },
      { title: "Recommandations automatiques pour le directeur", headers: ["#", "Recommandation"], rows: reco.map((t, i) => [i + 1, t]) }] };
};
