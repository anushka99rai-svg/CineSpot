const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const movieController = require("../controllers/movies.js");

router.get("/", wrapAsync(movieController.renderCatalogue));
router.get("/:id", wrapAsync(movieController.renderShow));

module.exports = router;
