// Données de démonstration : 2 écoles, un compte par rôle (mot de passe : Demo@2026)
const db = require("./database");
const { hash } = require("../utils/security");

function seed() {
  if (db.prepare("SELECT COUNT(*) n FROM schools").get().n > 0) return;
  let a = 42;
  const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (m, s) => m + s * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const FIRST = ["Ahmed","Mohamed","Yassine","Amine","Sami","Karim","Omar","Nour","Salma","Yasmine","Ines","Mariem","Sarra","Rania","Lina","Hedi","Aya","Eya","Walid","Fatma"];
  const LAST = ["Ben Ali","Trabelsi","Gharbi","Jlassi","Mansouri","Hammami","Bouazizi","Chaabane","Dridi","Ayari","Sassi","Mejri","Karoui","Zouari","Rezgui"];
  const REG = ["Tunis","Ariana","Ben Arous","Manouba","Sousse","Nabeul","Bizerte"];
  const SUBJ = [["Mathématiques",3],["Français",3],["Arabe",2],["Anglais",2],["Sciences",2]];
  const pw = hash("Demo@2026");
  const ins = (sql, ...p) => Number(db.prepare(sql).run(...p).lastInsertRowid);
  const user = (u, role, sid, fn, ln) => ins("INSERT INTO users(username,password,first_name,last_name,role,school_id) VALUES(?,?,?,?,?,?)", u, pw, fn, ln, role, sid);
  const pad = (n) => String(n).padStart(2, "0");
  const rdate = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const rangeDate = () => { const d = new Date(Date.UTC(2025, 8, 15) + int(0, 250) * 86400000); return d.toISOString().slice(0, 10); };

  db.exec("BEGIN");
  for (const [code, name, city, cap] of [["oliviers","École Les Oliviers","Tunis",220],["khaldoun","Collège Ibn Khaldoun","Sousse",180]]) {
    const sid = ins("INSERT INTO schools(name,city,capacity) VALUES(?,?,?)", name, city, cap);
    const tail = name.split(" ").pop();
    user(`admin_${code}`, "ADMIN", sid, "Admin", tail);
    const dir = user(`directeur_${code}`, "DIRECTOR", sid, "Directeur", tail);
    user(`compta_${code}`, "ACCOUNTANT", sid, "Comptable", tail);
    const subjects = SUBJ.map(([sn, coef], i) => {
      const t = user(i === 0 ? `prof_${code}` : `prof${i + 1}_${code}`, "TEACHER", sid, pick(FIRST), pick(LAST));
      return ins("INSERT INTO subjects(school_id,name,coef,teacher_id) VALUES(?,?,?,?)", sid, sn, coef, t);
    });
    const classes = [];
    for (const lv of ["7ème", "8ème", "9ème"]) for (const L of "AB")
      classes.push(ins("INSERT INTO classrooms(school_id,name,level,capacity) VALUES(?,?,?,30)", sid, `${lv} ${L}`, lv));
    const students = [];
    for (const c of classes) for (let k = int(9, 14); k > 0; k--) {
      const ey = pick([2022, 2023, 2023, 2024, 2024, 2024, 2025, 2025, 2025, 2025, 2025]);
      students.push(ins("INSERT INTO students(school_id,classroom_id,first_name,last_name,region,enrolled_year,left_school,annual_fee) VALUES(?,?,?,?,?,?,?,?)",
        sid, c, pick(FIRST), pick(LAST), pick(REG), ey, rnd() < 0.05 ? 1 : 0, pick([1000, 1200, 1500])));
    }
    students.slice(0, 6).forEach((s, i) => {
      const st = db.prepare("SELECT * FROM students WHERE id=?").get(s);
      const p = user(i === 0 ? `parent_${code}` : `parent${i + 1}_${code}`, "PARENT", sid, pick(FIRST), st.last_name);
      db.prepare("UPDATE students SET parent_id=?, left_school=0 WHERE id=?").run(p, s);
      if (i === 0) { const u = user(`eleve_${code}`, "STUDENT", sid, st.first_name, st.last_name); db.prepare("UPDATE students SET user_id=? WHERE id=?").run(u, s); }
    });
    const months = [[2025,9],[2025,10],[2025,12],[2026,1],[2026,3],[2026,4]];
    for (const s of students) {
      const fee = db.prepare("SELECT annual_fee f FROM students WHERE id=?").get(s).f;
      const ability = gauss(12, 3.2), bad = rnd() < 0.15;
      const trend = bad ? -2.5 : pick([0, 0, 0, -1.5, 1]);
      for (const sub of subjects) for (const t of [1, 2, 3]) {
        const v = Math.min(20, Math.max(0, ability + trend * (t - 1) / 2 + gauss(0, 1.8)));
        ins("INSERT INTO grades(student_id,subject_id,term,value) VALUES(?,?,?,?)", s, sub, t, Math.round(v * 4) / 4);
      }
      for (let k = bad ? int(6, 14) : int(0, 3); k > 0; k--) ins("INSERT INTO absences(student_id,date,is_late,justified) VALUES(?,?,0,?)", s, rangeDate(), rnd() < 0.4 ? 1 : 0);
      for (let k = int(0, 3); k > 0; k--) ins("INSERT INTO absences(student_id,date,is_late,justified) VALUES(?,?,1,0)", s, rangeDate());
      const ratio = pick([1, 1, 1, 0.75, 0.5, 0.25, 0]);
      const n = ratio ? Math.max(1, Math.round(ratio * 4)) : 0;
      for (const [y, m] of months.slice(0, n)) ins("INSERT INTO payments(school_id,student_id,amount,paid_on) VALUES(?,?,?,?)", sid, s, Math.round(fee * ratio / n * 100) / 100, rdate(y, m, int(1, 28)));
    }
    for (const c of classes) for (let d = 0; d < 5; d++) for (let j = 0; j < 2; j++)
      ins("INSERT INTO timetable(school_id,classroom_id,subject_id,room,weekday,start,end) VALUES(?,?,?,?,?,?,?)",
        sid, c, subjects[(d + j + c) % 5], `Salle ${1 + ((c + j) % 8)}`, d, j ? "09:00" : "08:00", j ? "10:00" : "09:00");
    for (const p of db.prepare("SELECT id FROM users WHERE school_id=? AND role='PARENT'").all(sid))
      for (const subj of ["Réunion parents-professeurs", "Rappel de paiement"])
        ins("INSERT INTO messages(school_id,sender_id,recipient_id,subject,body,created_at,is_read) VALUES(?,?,?,?,?,?,?)",
          sid, dir, p.id, subj, "Bonjour, merci de consulter les informations de l'établissement.", "2026-01-10", rnd() < 0.5 ? 1 : 0);
  }
  db.exec("COMMIT");
  console.log("Données de démonstration créées.");
}

module.exports = seed;
