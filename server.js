// Point d'entrée : démarre le serveur HTTP
const app = require("./backend/app");

const PORT = process.env.PORT || 3000;
if (require.main === module) app.listen(PORT, () => console.log(`EduCloud démarré : http://localhost:${PORT}`));

module.exports = app;
