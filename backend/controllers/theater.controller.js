const db = require("../config/db");

// ─────────────────────────────────────────
// GET ALL THEATERS
// GET /api/theaters
// ─────────────────────────────────────────
const getAllTheaters = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM theaters ORDER BY city ASC, name ASC"
    );

    const theaters = result.rows;

    return res.status(200).json({
      success: true,
      count: theaters.length,
      theaters,
    });

  } catch (err) {
    console.error("Get all theaters error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ─────────────────────────────────────────
// GET THEATERS BY CITY
// GET /api/theaters/city/:city
// ─────────────────────────────────────────
const getTheatersByCity = async (req, res) => {
  const { city } = req.params;

  try {
    const result = await db.query(
      "SELECT * FROM theaters WHERE city = $1 ORDER BY name ASC",
      [city]
    );

    const theaters = result.rows;

    return res.status(200).json({
      success: true,
      count: theaters.length,
      theaters,
    });

  } catch (err) {
    console.error("Get theaters by city error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = { getAllTheaters, getTheatersByCity };