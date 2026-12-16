const express = require("express");
const router = express.Router();

const controller = require("./city.controller");

router.post("/", controller.createCity);
router.get("/", controller.getAllCities);
router.put("/:id", controller.updateCity);
router.delete("/:id", controller.deleteCity);

module.exports = router;