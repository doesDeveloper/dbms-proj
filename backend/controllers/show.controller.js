const db = require("../config/db");

// ─────────────────────────────────────────
// GET SHOWS FOR A MOVIE
// GET /api/shows/movie/:movieId
// optional query: ?city=Bengaluru&date=2024-01-01
// ─────────────────────────────────────────
const getShowsByMovie = async (req, res) => {
  const { movieId } = req.params;
  const { city, date } = req.query;

  try {
    let query = `
      SELECT 
        s.show_id,
        s.show_date,
        s.show_time,
        s.price,
        s.total_seats,
        s.booked_seats,
        (s.total_seats - s.booked_seats) AS available_seats,
        t.theater_id,
        t.name        AS theater_name,
        t.city,
        t.address,
        m.title       AS movie_title
      FROM shows s
      JOIN theaters t ON s.theater_id = t.theater_id
      JOIN movies   m ON s.movie_id   = m.movie_id
      WHERE s.movie_id = $1
        AND s.show_date >= CURRENT_DATE
    `;

    const params = [movieId];
    let paramIndex = 2;

    if (city) {
      query += ` AND t.city = $${paramIndex}`;
      params.push(city);
      paramIndex++;
    }

    if (date) {
      query += ` AND s.show_date = $${paramIndex}`;
      params.push(date);
      paramIndex++;
    }

    query += ` ORDER BY s.show_date ASC, s.show_time ASC`;

    const result = await db.query(query, params);
    const shows = result.rows;

    // ✅ Group by theater
    const grouped = {};

    shows.forEach((show) => {
      const key = show.theater_id;

      if (!grouped[key]) {
        grouped[key] = {
          theater_id: show.theater_id,
          theater_name: show.theater_name,
          city: show.city,
          address: show.address,
          shows: [],
        };
      }

      grouped[key].shows.push({
        show_id: show.show_id,
        show_date: show.show_date,
        show_time: show.show_time,
        price: show.price,
        total_seats: show.total_seats,
        booked_seats: show.booked_seats,
        available_seats: show.available_seats,
      });
    });

    return res.status(200).json({
      success: true,
      movie_title: shows[0]?.movie_title || "",
      theaters: Object.values(grouped),
    });

  } catch (err) {
    console.error("Get shows by movie error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// GET SINGLE SHOW DETAILS
// GET /api/shows/:showId
// ─────────────────────────────────────────
const getShowById = async (req, res) => {
  const { showId } = req.params;

  try {
    const result = await db.query(
      `SELECT 
        s.show_id,
        s.show_date,
        s.show_time,
        s.price,
        s.total_seats,
        s.booked_seats,
        (s.total_seats - s.booked_seats) AS available_seats,
        t.theater_id,
        t.name        AS theater_name,
        t.city,
        t.address,
        t.total_rows,
        t.seats_per_row,
        m.movie_id,
        m.title       AS movie_title,
        m.genre,
        m.language,
        m.duration_min,
        m.poster_url
      FROM shows s
      JOIN theaters t ON s.theater_id = t.theater_id
      JOIN movies   m ON s.movie_id   = m.movie_id
      WHERE s.show_id = $1`,
      [showId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Show not found.",
      });
    }

    return res.status(200).json({
      success: true,
      show: result.rows[0],
    });

  } catch (err) {
    console.error("Get show by id error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// GET ALL CITIES
// GET /api/shows/cities
// ─────────────────────────────────────────
const getCities = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT DISTINCT t.city
       FROM theaters t
       JOIN shows s ON t.theater_id = s.theater_id
       WHERE s.show_date >= CURRENT_DATE
       ORDER BY t.city`
    );

    const cities = result.rows.map((r) => r.city);

    return res.status(200).json({
      success: true,
      cities,
    });

  } catch (err) {
    console.error("Get cities error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = { getShowsByMovie, getShowById, getCities };