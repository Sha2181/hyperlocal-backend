const express = require("express");
const router = express.Router();
const controller = require("./vendor.controller");
const auth = require("../../middleware/auth.middleware");

// Create vendor profile
router.post("/", auth, controller.createVendor);

// Get all vendors (for admin / testing)
router.get("/", controller.getAllVendors);

module.exports = router;