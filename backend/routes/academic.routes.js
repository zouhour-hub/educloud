// Vie scolaire : notes, bulletins, absences
const router = require("express").Router();
const { need } = require("../middleware/auth");
const { STAFF } = require("../config/roles");
const grades = require("../controllers/grade.controller");
const absences = require("../controllers/absence.controller");

router.get("/grades", need("TEACHER"), grades.entryPage);
router.post("/grades", need("TEACHER"), grades.save);
router.get("/bulletin/:id", need(...STAFF, "PARENT", "STUDENT"), grades.bulletin);

router.get("/absences", need("ADMIN", "TEACHER"), absences.list);
router.post("/absences", need("ADMIN", "TEACHER"), absences.create);

module.exports = router;
