const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/users.js");

router.get("/auth", userController.renderAuth);
router.get("/profile", isLoggedIn, userController.renderProfile);

module.exports = router;
