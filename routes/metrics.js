// routes/metrics.js
// Provides raw daily metric data for charting
//
// GET /api/metrics?days=30     — last N days of all metrics
// GET /api/metrics?from=YYYY-MM-DD&to=YYYY-MM-DD  — date range

const express = require("express");
const router  = express.Router();
const pool    = require("../db");

router.get("/", async (req, res) => {
  try {
    const userId = 1;
    const { days, from, to } = req.query;

    let query  = "SELECT * FROM behavioral_metrics WHERE user_id = ?";
    let values = [userId];

    if (from && to) {
      query += " AND date BETWEEN ? AND ?";
      values.push(from, to);
    } else {
      const limit = parseInt(days) || 30;
      // Subquery to get last N dates then sort ascending for chart display
      query = `
        SELECT * FROM behavioral_metrics
        WHERE user_id = ?
        ORDER BY date DESC
        LIMIT ?
      `;
      values = [userId, limit];
    }

    const [rows] = await pool.query(query, values);

    // Return oldest-first so chart X axis goes left-to-right
    const sorted = rows.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json({ success: true, count: sorted.length, data: sorted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

module.exports = router;
