const express = require("express");
const router = express.Router();

const controller = require("./report.controller");

router.get("/", controller.getBusinessReport);

module.exports = router;