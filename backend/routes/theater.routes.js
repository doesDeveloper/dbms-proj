const express = require("express");
const router = express.Router();
const {
  getAllTheaters,
  getTheatersByCity,
} = require("../controllers/theater.controller");

router.get("/",            getAllTheaters);
router.get("/city/:city",  getTheatersByCity);

module.exports = router;