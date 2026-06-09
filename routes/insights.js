// routes/insights.js
// Component 2 — Insight Explorer
//
// GET /api/insights           — all insights (with optional ?category= filter)
// GET /api/insights/:id       — single insight with full evidence + missing data

const express = require("express");
const router  = express.Router();
const pool    = require("../db");

// List all insights
router.get("/", async (req, res) => {
  try {
    const userId   = 1;
    const { category } = req.query;

    let query  = "SELECT id, category, title, description, confidence, impact, created_at FROM insights WHERE user_id = ?";
    let values = [userId];

    if (category) {
      query  += " AND category = ?";
      values.push(category);
    }

    query += " ORDER BY confidence DESC";

    const [rows] = await pool.query(query, values);

    // Return all unique categories too (for filter UI)
    const [cats] = await pool.query(
      "SELECT DISTINCT category FROM insights WHERE user_id = ? ORDER BY category ASC",
      [userId]
    );

    res.json({
      success: true,
      categories: cats.map(c => c.category),
      data: rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// Single insight — full detail
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isNaN(id)) return res.status(400).json({ success: false, error: "Invalid ID" });

    const [[insight]] = await pool.query("SELECT * FROM insights WHERE id = ?", [id]);
    if (!insight) return res.status(404).json({ success: false, error: "Insight not found" });

    // Parse JSON fields stored as strings in DB
    insight.supporting_evidence = JSON.parse(insight.supporting_evidence || "[]");
    insight.missing_data        = JSON.parse(insight.missing_data || "[]");

    res.json({ success: true, data: insight });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

module.exports = router;
