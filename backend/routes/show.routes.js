const express = require("express");
const router = express.Router();
const {
  getShowsByMovie,
  getShowById,
  getCities,
} = require("../controllers/show.controller");

router.get("/cities",          getCities);
router.get("/movie/:movieId",  getShowsByMovie);
router.get("/:showId",         getShowById);

module.exports = router;