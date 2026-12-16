const express = require("express");
const router = express.Router();

const auth = require("../../middleware/auth.middleware");
const controller = require("./vendor.controller");

router.post("/", auth, controller.createVendor);
router.get("/", controller.getAllVendors);
router.put("/:id", controller.updateVendor);
router.delete("/:id", controller.deleteVendor);

module.exports = router;