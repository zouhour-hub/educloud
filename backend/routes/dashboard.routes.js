// Module Business Intelligence : réservé au directeur et à l'administration
const router = require("express").Router();
const { need } = require("../middleware/auth");
const dashboard = require("../controllers/dashboard.controller");

for (const [key, , url] of dashboard.TABS) {
  router.get("/bi/" + url, need("ADMIN", "DIRECTOR"), dashboard.show(key));
}

module.exports = router;
