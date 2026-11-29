// Rôles, libellés et menus de navigation par profil
const ROLE_NAMES = { ADMIN: "Administrateur", DIRECTOR: "Directeur", TEACHER: "Enseignant", ACCOUNTANT: "Comptable", PARENT: "Parent", STUDENT: "Élève" };
const ALL = ["ADMIN", "DIRECTOR", "TEACHER", "ACCOUNTANT", "PARENT", "STUDENT"];
const STAFF = ["ADMIN", "DIRECTOR", "TEACHER"];

const NAV = {
  ADMIN: [["/bi/general", "Tableaux de bord"], ["/students", "Élèves"], ["/classes", "Classes"], ["/timetable", "Emploi du temps"], ["/absences", "Absences"], ["/payments", "Paiements"], ["/messages/send", "Messages"], ["/subjects", "Matières"], ["/users", "Utilisateurs"]],
  DIRECTOR: [["/bi/general", "Tableaux de bord"], ["/students", "Élèves"], ["/classes", "Classes"], ["/timetable", "Emploi du temps"], ["/payments", "Paiements"], ["/messages/send", "Messages"]],
  TEACHER: [["/grades", "Saisie des notes"], ["/students", "Élèves"], ["/classes", "Classes"], ["/timetable", "Emploi du temps"], ["/absences", "Absences"], ["/messages/send", "Messages"]],
  ACCOUNTANT: [["/payments", "Paiements"], ["/students", "Élèves"]],
  PARENT: [["/", "Bulletins"], ["/timetable", "Emploi du temps"], ["/messages", "Messages"]],
  STUDENT: [["/", "Mon bulletin"], ["/timetable", "Emploi du temps"]],
};

module.exports = { ROLE_NAMES, ALL, STAFF, NAV };
