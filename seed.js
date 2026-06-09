// seed.js — Run once: node seed.js
// Creates all tables and inserts realistic mock behavioral data for one user

const pool = require("./db");

async function seed() {
  const conn = await pool.getConnection();
  try {
    console.log("Creating tables...");

    // users — one user for this prototype
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        avatar_initials VARCHAR(4),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // behavioral_metrics — daily snapshot of key behavioral signals
    await conn.query(`
      CREATE TABLE IF NOT EXISTS behavioral_metrics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        date DATE,
        sleep_score INT,           -- 0-100
        focus_score INT,           -- 0-100
        social_energy INT,         -- 0-100
        mood_score INT,            -- 0-100
        productivity_score INT,    -- 0-100
        stress_level INT,          -- 0-100 (higher = more stress)
        confidence DECIMAL(3,2),   -- 0.00–1.00 how confident the model is
        notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // insights — specific behavioral observations derived from metrics
    await conn.query(`
      CREATE TABLE IF NOT EXISTS insights (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        category VARCHAR(80),      -- e.g. 'Sleep', 'Focus', 'Social'
        title VARCHAR(200),
        description TEXT,
        confidence DECIMAL(3,2),   -- model confidence 0.00–1.00
        supporting_evidence TEXT,  -- JSON array of evidence strings
        missing_data TEXT,         -- JSON array of what data gaps exist
        impact ENUM('positive','negative','neutral'),
        created_at DATE,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // timeline_events — narrative events that mark behavioral pattern shifts
    await conn.query(`
      CREATE TABLE IF NOT EXISTS timeline_events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        event_date DATE,
        period_label VARCHAR(80),  -- e.g. 'Early March', 'Mid April'
        title VARCHAR(200),
        description TEXT,
        pattern_type VARCHAR(80),  -- e.g. 'shift', 'peak', 'decline', 'stable'
        metrics_snapshot TEXT,     -- JSON of key metric values at this point
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    console.log("Tables created. Clearing old data...");
    await conn.query("DELETE FROM timeline_events");
    await conn.query("DELETE FROM insights");
    await conn.query("DELETE FROM behavioral_metrics");
    await conn.query("DELETE FROM users");
    await conn.query("ALTER TABLE users AUTO_INCREMENT = 1");

    // Insert one user
    await conn.query(
      "INSERT INTO users (name, avatar_initials) VALUES (?, ?)",
      ["Alex Rivera", "AR"]
    );
    const userId = 1;

    console.log("Inserting behavioral metrics (90 days)...");

    // Generate 90 days of daily metrics with realistic wave patterns
    const metrics = [];
    const startDate = new Date("2025-03-01");

    for (let i = 0; i < 90; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split("T")[0];

      // Simulate realistic behavioral arcs:
      // March: low period (stress, poor sleep)
      // April: recovery arc
      // May: peak performance
      const phase = i < 30 ? "low" : i < 60 ? "recovery" : "peak";
      const noise = () => Math.floor(Math.random() * 12) - 6;

      let base;
      if (phase === "low") {
        base = { sleep: 48, focus: 42, social: 38, mood: 40, productivity: 44, stress: 68 };
      } else if (phase === "recovery") {
        const progress = (i - 30) / 30;
        base = {
          sleep:        Math.floor(48 + progress * 30),
          focus:        Math.floor(42 + progress * 32),
          social:       Math.floor(38 + progress * 28),
          mood:         Math.floor(40 + progress * 34),
          productivity: Math.floor(44 + progress * 30),
          stress:       Math.floor(68 - progress * 30),
        };
      } else {
        base = { sleep: 78, focus: 74, social: 66, mood: 74, productivity: 74, stress: 38 };
      }

      const clamp = (v) => Math.max(5, Math.min(99, v + noise()));
      const confidence = phase === "low" ? 0.62 : phase === "recovery" ? 0.74 : 0.88;

      metrics.push([
        userId, dateStr,
        clamp(base.sleep), clamp(base.focus), clamp(base.social),
        clamp(base.mood),  clamp(base.productivity), clamp(base.stress),
        confidence + (Math.random() * 0.08 - 0.04), ""
      ]);
    }

    for (const m of metrics) {
      await conn.query(
        `INSERT INTO behavioral_metrics
         (user_id, date, sleep_score, focus_score, social_energy, mood_score, productivity_score, stress_level, confidence, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        m
      );
    }

    console.log("Inserting insights...");

    const insights = [
      [
        userId, "Sleep", "Sleep disruption linked to late-screen exposure",
        "Your sleep scores drop an average of 18 points on days following late-night device usage after 11 PM. This pattern has appeared consistently across 22 of the past 30 days.",
        0.87,
        JSON.stringify(["Sleep score avg 47 on high-screen days vs 65 on low-screen days", "Pattern observed across 22/30 nights in March", "Correlation coefficient: 0.74 between screen time and sleep degradation"]),
        JSON.stringify(["Exact screen-time duration not tracked", "Blue light filter usage unknown"]),
        "negative", "2025-03-15"
      ],
      [
        userId, "Focus", "Peak focus window identified: 9–11 AM",
        "Analysis of your productivity and focus signals shows a consistent high-performance window between 9 and 11 AM. Tasks completed in this window have 34% higher quality ratings than afternoon equivalents.",
        0.91,
        JSON.stringify(["Focus scores average 82 between 9–11 AM vs 58 in afternoon", "Productivity peaks correlate with this window across 85% of measured days", "Mood scores also 15% higher before noon"]),
        JSON.stringify(["Exact task-type data not available", "Calendar integration not yet active"]),
        "positive", "2025-04-02"
      ],
      [
        userId, "Social", "Social withdrawal pattern during high-stress periods",
        "When your stress score exceeds 70, your social energy drops below 40 within 48 hours. This withdrawal cycle has appeared in 3 distinct episodes over the past 90 days.",
        0.79,
        JSON.stringify(["3 episodes identified: March 8–12, March 19–23, April 3–7", "Social energy drops avg 28 points within 2 days of stress spike", "Recovery takes 5–7 days post-stress normalisation"]),
        JSON.stringify(["Social interaction quality not measured", "External context (work deadlines, personal events) not captured"]),
        "negative", "2025-03-22"
      ],
      [
        userId, "Mood", "Mood resilience has improved significantly since April",
        "Your mood floor — the lowest point on difficult days — has risen from 32 in March to 58 in May. This suggests improved emotional regulation or environment improvement, though the cause is uncertain.",
        0.73,
        JSON.stringify(["March mood floor: avg 32", "April mood floor: avg 44", "May mood floor: avg 58", "High-stress days show smaller mood dips than in March"]),
        JSON.stringify(["Specific mood triggers not yet identified", "Journaling data not available to contextualise"]),
        "positive", "2025-05-01"
      ],
      [
        userId, "Productivity", "Productivity recovery leading broader behavioral recovery",
        "Productivity scores began rising 8–12 days before mood and social scores improved, suggesting that structured output may be a driver (rather than a result) of your broader wellbeing arc.",
        0.68,
        JSON.stringify(["Productivity uptick started March 28", "Mood uptick started April 8 (11 days later)", "Social energy uptick started April 10 (13 days later)"]),
        JSON.stringify(["Causality cannot be confirmed without longer baseline", "External motivators (projects, deadlines) not tracked"]),
        "positive", "2025-04-12"
      ],
      [
        userId, "Stress", "Stress spikes cluster around mid-week",
        "Tuesdays and Wednesdays show stress scores 22 points higher on average than the rest of the week. This pattern held across all 12 measured weeks.",
        0.84,
        JSON.stringify(["Tue/Wed avg stress: 71", "Thu–Mon avg stress: 49", "Pattern consistent across all 12 weeks", "Friday shows largest stress drop week-over-week"]),
        JSON.stringify(["Work schedule not integrated", "Meeting density on affected days unknown"]),
        "negative", "2025-04-18"
      ],
    ];

    for (const ins of insights) {
      await conn.query(
        `INSERT INTO insights
         (user_id, category, title, description, confidence, supporting_evidence, missing_data, impact, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ins
      );
    }

    console.log("Inserting timeline events...");

    const events = [
      [
        userId, "2025-03-01", "Early March",
        "Low-energy baseline established",
        "Behavioral signals across all dimensions are in a low state. Sleep quality is poor, focus is fragmented, and social engagement is minimal. Stress is elevated and mood is subdued.",
        "decline",
        JSON.stringify({ sleep: 48, focus: 42, mood: 40, stress: 68, productivity: 44 })
      ],
      [
        userId, "2025-03-10", "Mid March",
        "Stress peak — withdrawal cycle begins",
        "Stress scores reach a 90-day high. Social energy drops sharply within 48 hours. Sleep worsens. A clear withdrawal-under-pressure pattern emerges for the first time.",
        "peak",
        JSON.stringify({ sleep: 38, focus: 35, mood: 32, stress: 82, productivity: 38 })
      ],
      [
        userId, "2025-03-25", "Late March",
        "Productivity begins recovering first",
        "Despite mood and social energy still being low, productivity scores start climbing. This is the first positive signal in any behavioral dimension since early March.",
        "shift",
        JSON.stringify({ sleep: 50, focus: 52, mood: 41, stress: 65, productivity: 58 })
      ],
      [
        userId, "2025-04-07", "Early April",
        "Mood and social energy begin to follow",
        "Mood scores rise above 50 for the first time. Social energy starts recovering, lagging productivity by ~11 days. Sleep quality improves measurably.",
        "shift",
        JSON.stringify({ sleep: 62, focus: 61, mood: 52, stress: 55, productivity: 66 })
      ],
      [
        userId, "2025-04-22", "Mid April",
        "Stress normalises — recovery accelerates",
        "Stress levels drop below 50 for the first time in 7 weeks. All behavioral dimensions are now trending upward simultaneously. The recovery arc is well-established.",
        "shift",
        JSON.stringify({ sleep: 70, focus: 68, mood: 63, stress: 48, productivity: 72 })
      ],
      [
        userId, "2025-05-10", "Early May",
        "Behavioral peak — all dimensions align",
        "Sleep, focus, mood, and productivity are all at 90-day highs simultaneously. Social energy is at its highest recorded point. Stress is at its lowest. A clear high-performance state.",
        "peak",
        JSON.stringify({ sleep: 82, focus: 79, mood: 78, stress: 32, productivity: 80 })
      ],
      [
        userId, "2025-05-25", "Late May",
        "Stable high-performance plateau",
        "Behavioral scores remain elevated with reduced volatility. The high-performance state appears to be stabilising rather than being a temporary spike. Pattern confidence is high.",
        "stable",
        JSON.stringify({ sleep: 79, focus: 76, mood: 75, stress: 36, productivity: 77 })
      ],
    ];

    for (const ev of events) {
      await conn.query(
        `INSERT INTO timeline_events
         (user_id, event_date, period_label, title, description, pattern_type, metrics_snapshot)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ev
      );
    }

    console.log("\n✅ Chronis database seeded successfully!");
    console.log("Now run: node app.js → open http://localhost:3000");
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    conn.release();
    process.exit();
  }
}

seed();
