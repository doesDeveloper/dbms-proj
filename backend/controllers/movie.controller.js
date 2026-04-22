const db = require("../config/db");

// ─────────────────────────────────────────
// GET ALL MOVIES
// GET /api/movies
// ─────────────────────────────────────────
const getAllMovies = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM movies 
       WHERE is_active = TRUE 
       ORDER BY release_date DESC`
    );

    const movies = result.rows;

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });

  } catch (err) {
    console.error("Get all movies error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// GET SINGLE MOVIE
// GET /api/movies/:id
// ─────────────────────────────────────────
const getMovieById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      `SELECT * FROM movies 
       WHERE movie_id = $1 
       AND is_active = TRUE`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Movie not found.",
      });
    }

    return res.status(200).json({
      success: true,
      movie: result.rows[0],
    });

  } catch (err) {
    console.error("Get movie by id error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// GET MOVIES BY CITY
// GET /api/movies/city/:city
// ─────────────────────────────────────────
const getMoviesByCity = async (req, res) => {
  const { city } = req.params;

  try {
    const result = await db.query(
      `SELECT DISTINCT m.*
       FROM movies m
       JOIN shows s   ON m.movie_id   = s.movie_id
       JOIN theaters t ON s.theater_id = t.theater_id
       WHERE t.city = $1
         AND m.is_active = TRUE
         AND s.show_date >= CURRENT_DATE
       ORDER BY m.release_date DESC`,
      [city]
    );

    const movies = result.rows;

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });

  } catch (err) {
    console.error("Get movies by city error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = { getAllMovies, getMovieById, getMoviesByCity };