// app.js — Chronis Express server

const express = require("express");
const cors    = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));   // serves everything in /public

// API routes — each component has its own file
app.use("/api/dashboard",  require("./routes/dashboard"));
app.use("/api/insights",   require("./routes/insights"));
app.use("/api/timeline",   require("./routes/timeline"));
app.use("/api/metrics",    require("./routes/metrics"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "Chronis", version: "1.0.0" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Chronis running at http://localhost:${PORT}`);
});
