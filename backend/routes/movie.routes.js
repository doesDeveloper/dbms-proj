const express = require("express");
const router = express.Router();
const {
  getAllMovies,
  getMovieById,
  getMoviesByCity,
} = require("../controllers/movie.controller");

router.get("/",            getAllMovies);
router.get("/city/:city",  getMoviesByCity);
router.get("/:id",         getMovieById);

module.exports = router;