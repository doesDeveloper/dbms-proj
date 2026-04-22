const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} = require("../controllers/booking.controller");
const verifyToken = require("../middleware/auth.middleware");

// All booking routes are protected
router.post("/",                        verifyToken, createBooking);
router.get("/my",                       verifyToken, getMyBookings);
router.get("/:bookingId",               verifyToken, getBookingById);
router.put("/:bookingId/cancel",        verifyToken, cancelBooking);

module.exports = router;