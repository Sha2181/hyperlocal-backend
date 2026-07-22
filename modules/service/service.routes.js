const express = require("express");
const router = express.Router();
const controller = require("./service.controller");
const auth = require("../../middleware/auth.middleware");

router.post("/", auth, controller.createService);
router.get("/", controller.getServices);

module.exports = router;