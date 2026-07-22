const express = require("express");
const router = express.Router();

const categoryController = require("./category.controller");
const auth = require("../../middleware/auth.middleware");

router.post("/", auth, categoryController.createCategory);

router.get("/", categoryController.getCategories);

router.get("/:id", categoryController.getCategoryById);

router.put("/:id", auth, categoryController.updateCategory);

router.delete("/:id", auth, categoryController.deleteCategory);

module.exports = router;