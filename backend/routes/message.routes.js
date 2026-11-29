const router = require("express").Router();
const { need } = require("../middleware/auth");
const { STAFF } = require("../config/roles");
const messages = require("../controllers/message.controller");

router.get("/messages/send", need(...STAFF), messages.sendPage);
router.post("/messages/send", need(...STAFF), messages.send);
router.get("/messages", need("PARENT"), messages.inbox);

module.exports = router;
