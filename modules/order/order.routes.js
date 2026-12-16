const express = require("express");
const router = express.Router();

const auth = require("../../middleware/auth.middleware");
const controller = require("./order.controller");

router.post("/", auth, controller.createOrder);

router.get("/", controller.getAllOrders);

router.get("/:id", controller.getOrderById);

router.patch("/:id/status", controller.updateOrderStatus);

module.exports = router;