const db = require("../config/db");

// ─────────────────────────────────────────
// CREATE BOOKING
// ─────────────────────────────────────────
const createBooking = async (req, res) => {
  const { show_id, seat_ids } = req.body;
  const user_id = req.user.user_id;

  if (!show_id || !seat_ids || !Array.isArray(seat_ids) || seat_ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: "show_id and seat_ids array are required.",
    });
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    // 1️⃣ Lock show
    const showResult = await client.query(
      "SELECT * FROM shows WHERE show_id = $1 FOR UPDATE",
      [show_id]
    );

    if (showResult.rows.length === 0) {
      throw new Error("Show not found.");
    }

    const show = showResult.rows[0];
    const availableSeats = show.total_seats - show.booked_seats;

    if (seat_ids.length > availableSeats) {
      throw new Error(`Only ${availableSeats} seats available.`);
    }

    // 2️⃣ Lock seats
    const seatResult = await client.query(
      `SELECT * FROM seats
       WHERE seat_id = ANY($1::int[])
       AND show_id = $2
       FOR UPDATE`,
      [seat_ids, show_id]
    );

    if (seatResult.rows.length !== seat_ids.length) {
      throw new Error("One or more seats are invalid.");
    }

    const alreadyBooked = seatResult.rows.filter(s => s.is_booked);
    if (alreadyBooked.length > 0) {
      const codes = alreadyBooked.map(s => s.seat_code).join(", ");
      throw new Error(`Seats already booked: ${codes}`);
    }

    // 3️⃣ Create booking
    const total_amount = show.price * seat_ids.length;

    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, show_id, num_seats, total_amount, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [user_id, show_id, seat_ids.length, total_amount]
    );

    const booking = bookingResult.rows[0];

    // 4️⃣ Insert booking_seats
    for (let seatId of seat_ids) {
      await client.query(
        "INSERT INTO booking_seats (booking_id, seat_id) VALUES ($1, $2)",
        [booking.booking_id, seatId]
      );
    }

    // 5️⃣ Update seats
    await client.query(
      "UPDATE seats SET is_booked = true WHERE seat_id = ANY($1::int[])",
      [seat_ids]
    );

    // 6️⃣ Update show seat count
    await client.query(
      "UPDATE shows SET booked_seats = booked_seats + $1 WHERE show_id = $2",
      [seat_ids.length, show_id]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Booking confirmed!",
      booking,
    });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Create booking error:", err.message);
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  } finally {
    client.release();
  }
};

// ─────────────────────────────────────────
// GET MY BOOKINGS
// ─────────────────────────────────────────
const getMyBookings = async (req, res) => {
  const user_id = req.user.user_id;

  try {
    const result = await db.query(
      `SELECT 
        b.booking_id,
        b.num_seats,
        b.total_amount,
        b.status,
        b.booked_at,
        s.show_id,
        s.show_date,
        s.show_time,
        m.title AS movie_title,
        m.genre,
        m.language,
        m.duration_min,
        m.poster_url,
        t.name AS theater_name,
        t.city
      FROM bookings b
      JOIN shows s ON b.show_id = s.show_id
      JOIN movies m ON s.movie_id = m.movie_id
      JOIN theaters t ON s.theater_id = t.theater_id
      WHERE b.user_id = $1
      ORDER BY b.booked_at DESC`,
      [user_id]
    );

    const bookings = result.rows;

    for (let booking of bookings) {
      const seatResult = await db.query(
        `SELECT st.seat_code
         FROM booking_seats bs
         JOIN seats st ON bs.seat_id = st.seat_id
         WHERE bs.booking_id = $1
         ORDER BY st.row_label, st.seat_no`,
        [booking.booking_id]
      );

      booking.seats = seatResult.rows.map(s => s.seat_code);
    }

    return res.json({
      success: true,
      count: bookings.length,
      bookings,
    });

  } catch (err) {
    console.error("Get my bookings error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// GET SINGLE BOOKING
// ─────────────────────────────────────────
const getBookingById = async (req, res) => {
  const { bookingId } = req.params;
  const user_id = req.user.user_id;

  try {
    const result = await db.query(
      `SELECT 
        b.*, 
        m.title AS movie_title,
        t.name AS theater_name,
        t.city
      FROM bookings b
      JOIN shows s ON b.show_id = s.show_id
      JOIN movies m ON s.movie_id = m.movie_id
      JOIN theaters t ON s.theater_id = t.theater_id
      WHERE b.booking_id = $1 AND b.user_id = $2`,
      [bookingId, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const booking = result.rows[0];

    const seatResult = await db.query(
      `SELECT st.seat_code
       FROM booking_seats bs
       JOIN seats st ON bs.seat_id = st.seat_id
       WHERE bs.booking_id = $1`,
      [bookingId]
    );

    booking.seats = seatResult.rows.map(s => s.seat_code);

    return res.json({
      success: true,
      booking,
    });

  } catch (err) {
    console.error("Get booking error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// CANCEL BOOKING
// ─────────────────────────────────────────
const cancelBooking = async (req, res) => {
  const { bookingId } = req.params;
  const user_id = req.user.user_id;

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      "SELECT * FROM bookings WHERE booking_id = $1 AND user_id = $2 FOR UPDATE",
      [bookingId, user_id]
    );

    if (result.rows.length === 0) {
      throw new Error("Booking not found.");
    }

    const booking = result.rows[0];

    if (booking.status === "cancelled") {
      throw new Error("Booking already cancelled.");
    }

    const seatResult = await client.query(
      "SELECT seat_id FROM booking_seats WHERE booking_id = $1",
      [bookingId]
    );

    const seatIds = seatResult.rows.map(r => r.seat_id);

    if (seatIds.length > 0) {
      await client.query(
        "UPDATE seats SET is_booked = false WHERE seat_id = ANY($1::int[])",
        [seatIds]
      );
    }

    await client.query(
      "UPDATE shows SET booked_seats = booked_seats - $1 WHERE show_id = $2",
      [booking.num_seats, booking.show_id]
    );

    await client.query(
      "UPDATE bookings SET status = 'cancelled' WHERE booking_id = $1",
      [bookingId]
    );

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "Booking cancelled successfully.",
    });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Cancel booking error:", err.message);
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  } finally {
    client.release();
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};