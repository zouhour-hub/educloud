// Gestion de l'établissement : élèves, classes, emploi du temps, matières, utilisateurs
const router = require("express").Router();
const { need } = require("../middleware/auth");
const { STAFF } = require("../config/roles");
const students = require("../controllers/student.controller");
const classes = require("../controllers/classroom.controller");
const timetable = require("../controllers/timetable.controller");
const subjects = require("../controllers/subject.controller");
const users = require("../controllers/user.controller");

router.get("/students", need(...STAFF, "ACCOUNTANT"), students.list);
router.get("/students/new", need("ADMIN"), students.newPage);
router.post("/students/new", need("ADMIN"), students.create);

router.get("/classes", need(...STAFF), classes.list);
router.post("/classes/new", need("ADMIN"), classes.create);

router.get("/timetable", need("ADMIN", "DIRECTOR", "TEACHER", "PARENT", "STUDENT"), timetable.show);

router.get("/subjects", need("ADMIN"), subjects.list);
router.post("/subjects/new", need("ADMIN"), subjects.create);

router.get("/users", need("ADMIN"), users.list);
router.post("/users/new", need("ADMIN"), users.create);

module.exports = router;
