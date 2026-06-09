// routes/timeline.js
// Component 3 — Narrative Timeline
//
// GET /api/timeline                    — all timeline events (oldest first)
// GET /api/timeline/:id                — single event detail

const express = require("express");
const router  = express.Router();
const pool    = require("../db");

// All timeline events
router.get("/", async (req, res) => {
  try {
    const userId = 1;

    const [events] = await pool.query(
      `SELECT * FROM timeline_events WHERE user_id = ? ORDER BY event_date ASC`,
      [userId]
    );

    // Parse JSON metrics snapshot for each event
    const parsed = events.map(ev => ({
      ...ev,
      metrics_snapshot: JSON.parse(ev.metrics_snapshot || "{}"),
    }));

    res.json({ success: true, data: parsed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// Single timeline event
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isNaN(id)) return res.status(400).json({ success: false, error: "Invalid ID" });

    const [[event]] = await pool.query("SELECT * FROM timeline_events WHERE id = ?", [id]);
    if (!event) return res.status(404).json({ success: false, error: "Event not found" });

    event.metrics_snapshot = JSON.parse(event.metrics_snapshot || "{}");
    res.json({ success: true, data: event });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

module.exports = router;
