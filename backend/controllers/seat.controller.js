const db = require("../config/db");

// ─────────────────────────────────────────
// GET ALL SEATS FOR A SHOW
// GET /api/seats/show/:showId
// ─────────────────────────────────────────
const getSeatsByShow = async (req, res) => {
  const { showId } = req.params;

  try {
    // ✅ Check if show exists
    const showResult = await db.query(
      "SELECT show_id, total_seats, booked_seats FROM shows WHERE show_id = $1",
      [showId]
    );

    if (showResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Show not found.",
      });
    }

    const show = showResult.rows[0];

    // ✅ Get seats
    const seatResult = await db.query(
      `SELECT 
        seat_id,
        seat_code,
        row_label,
        seat_no,
        is_booked
       FROM seats
       WHERE show_id = $1
       ORDER BY row_label ASC, seat_no ASC`,
      [showId]
    );

    const seats = seatResult.rows;

    // ✅ Group by row
    const seatMap = {};

    seats.forEach((seat) => {
      if (!seatMap[seat.row_label]) {
        seatMap[seat.row_label] = [];
      }

      seatMap[seat.row_label].push({
        seat_id: seat.seat_id,
        seat_code: seat.seat_code,
        seat_no: seat.seat_no,
        is_booked: seat.is_booked, // PostgreSQL already returns true/false
      });
    });

    return res.status(200).json({
      success: true,
      show_id: parseInt(showId),
      total_seats: show.total_seats,
      booked_seats: show.booked_seats,
      available_seats: show.total_seats - show.booked_seats,
      seat_map: seatMap,
    });

  } catch (err) {
    console.error("Get seats by show error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = { getSeatsByShow };