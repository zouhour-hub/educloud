const router = require("express").Router();
const auth = require("../controllers/auth.controller");
const home = require("../controllers/home.controller");
const { need } = require("../middleware/auth");
const { ALL } = require("../config/roles");

router.get("/login", auth.loginPage);
router.post("/login", auth.login);
router.post("/logout", auth.logout);
router.get("/signup", auth.signupPage);
router.post("/signup", auth.signup);
router.get("/", need(...ALL), home.home);

module.exports = router;
