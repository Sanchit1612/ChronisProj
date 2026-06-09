// routes/dashboard.js
// Component 1 — Dashboard
//
// GET /api/dashboard
//   Returns: user info, today's scores, 7-day trend deltas, overall confidence,
//            top insight summary, and sparkline data for each metric

const express = require("express");
const router  = express.Router();
const pool    = require("../db");

router.get("/", async (req, res) => {
  try {
    const userId = 1; // single-user prototype

    // Get user info
    const [[user]] = await pool.query("SELECT * FROM users WHERE id = ?", [userId]);

    // Get the most recent day's metrics
    const [[today]] = await pool.query(
      `SELECT * FROM behavioral_metrics
       WHERE user_id = ? ORDER BY date DESC LIMIT 1`,
      [userId]
    );

    // Get metrics for the last 7 days (for delta calculation + sparklines)
    const [last7] = await pool.query(
      `SELECT * FROM behavioral_metrics
       WHERE user_id = ? ORDER BY date DESC LIMIT 7`,
      [userId]
    );

    // Get metrics from 7–14 days ago (to compute week-over-week change)
    const [prev7] = await pool.query(
      `SELECT * FROM behavioral_metrics
       WHERE user_id = ? ORDER BY date DESC LIMIT 7 OFFSET 7`,
      [userId]
    );

    // Calculate average for a metric across an array of rows
    const avg = (rows, key) =>
      rows.length ? rows.reduce((s, r) => s + (r[key] || 0), 0) / rows.length : 0;

    const metrics = ["sleep_score", "focus_score", "social_energy", "mood_score", "productivity_score", "stress_level"];

    // Compute deltas: positive = improved (except stress where lower is better)
    const deltas = {};
    for (const m of metrics) {
      const curr = avg(last7, m);
      const prev = avg(prev7, m);
      deltas[m] = m === "stress_level"
        ? Math.round(prev - curr)   // stress: reduction is positive
        : Math.round(curr - prev);  // others: increase is positive
    }

    // Overall confidence = average confidence across last 7 days
    const overallConfidence = Math.round(avg(last7, "confidence") * 100);

    // Sparkline: last 7 days of each metric (oldest first for left-to-right charts)
    const sparklines = {};
    const reversed = [...last7].reverse();
    for (const m of metrics) {
      sparklines[m] = reversed.map(r => r[m]);
    }

    // Latest 2 insights as summary cards
    const [recentInsights] = await pool.query(
      `SELECT id, category, title, confidence, impact
       FROM insights WHERE user_id = ? ORDER BY created_at DESC LIMIT 2`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        user,
        today,
        deltas,
        overallConfidence,
        sparklines,
        recentInsights,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

module.exports = router;
