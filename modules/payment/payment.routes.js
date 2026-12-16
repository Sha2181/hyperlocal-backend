const express = require("express");
const router = express.Router();

const controller = require("./payment.controller");

router.post("/", controller.createPayment);
router.post("/verify", controller.verifyPayment);
router.get("/", controller.getAllPayments);
router.patch("/:id/status", controller.updatePaymentStatus);

module.exports = router;