const router = require("express").Router();
const { need } = require("../middleware/auth");
const payments = require("../controllers/payment.controller");

router.get("/payments", need("ACCOUNTANT", "ADMIN", "DIRECTOR"), payments.list);
router.post("/payments", need("ACCOUNTANT", "ADMIN"), payments.create);

module.exports = router;
