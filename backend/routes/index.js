const router = require("express").Router();

router.use(require("./auth.routes"));
router.use(require("./school.routes"));
router.use(require("./academic.routes"));
router.use(require("./finance.routes"));
router.use(require("./message.routes"));
router.use(require("./dashboard.routes"));

module.exports = router;
