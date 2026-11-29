# EduCloud – SaaS de gestion scolaire avec Business Intelligence

Application multi-écoles et multi-profils (Admin, Directeur, Enseignant, Comptable, Parent, Élève)
avec 6 tableaux de bord d'aide à la décision.

## Lancer
    npm install
    npm start          (ou npm run dev : redémarrage automatique)
→ http://localhost:3000   (Node.js 22.13 ou plus récent requis)

## Avec Docker
    docker compose up --build

## Comptes de démonstration (mot de passe : Demo@2026)
admin_oliviers, directeur_oliviers, prof_oliviers, compta_oliviers, parent_oliviers, eleve_oliviers
(mêmes comptes avec le suffixe _khaldoun pour la 2ème école)

## Architecture (MVC)
    server.js                      point d'entrée
    backend/
      app.js                       configuration Express (sessions, vues, routes)
      config/                      database.js (SQLite + tables), seed.js (données démo), roles.js
      models/                      accès aux données : School, User, Student, Classroom, Subject,
                                   Grade, Absence, Payment, Message, Timetable
      controllers/                 logique de chaque page
      routes/                      URLs, protégées par rôle (middleware need)
      middleware/auth.js           utilisateur connecté, messages flash, contrôle des rôles
      services/analytics/          les 6 tableaux de bord BI (général, financier, pédagogique,
                                   absences, alertes précoces, stratégique)
      utils/                       security (hachage), stats (régression, corrélation), html
    frontend/
      views/pages/                 pages EJS
      views/partials/              en-tête, pied de page, tableau, formulaire
      public/css, public/js        style et graphiques Chart.js
