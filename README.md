# Chronis — Behavioral Intelligence Platform
### Task C: End-to-End User Experience Prototype

A full-stack behavioral data explorer built with Node.js, Express, and MySQL.

---

## What's Inside

| Component | What it does |
|---|---|
| **Dashboard** | Today's behavioral scores, 7-day trend sparklines, confidence ring, 30-day chart |
| **Insight Explorer** | Browse and filter AI-generated behavioral insights with evidence & uncertainty |
| **Narrative Timeline** | Chronological view of behavioral pattern shifts over 90 days |
| **Product Rationale** | See `PRODUCT_RATIONALE.md` |

---

## How to Run

### Step 1 — Install dependencies
```bash
cd chronis
npm install
```

### Step 2 — Create the MySQL database
In MySQL Workbench or terminal:
```sql
CREATE DATABASE chronis;
```

### Step 3 — Configure your .env
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=chronis
PORT=3000
```

### Step 4 — Seed the database
```bash
node seed.js
```
Expected output:
```
Creating tables...
Tables created. Clearing old data...
Inserting behavioral metrics (90 days)...
Inserting insights...
Inserting timeline events...
✅ Chronis database seeded successfully!
```

### Step 5 — Start the server
```bash
node app.js
```

### Step 6 — Open in browser
```
http://localhost:3000
```

---

## API Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard` | User info, today's scores, 7-day deltas, confidence, sparklines |
| GET | `/api/insights` | All insights (optional `?category=Sleep`) |
| GET | `/api/insights/:id` | Single insight with evidence + missing data |
| GET | `/api/timeline` | All timeline events ordered by date |
| GET | `/api/timeline/:id` | Single timeline event |
| GET | `/api/metrics?days=30` | Raw daily metrics for the last N days |
| GET | `/api/health` | Health check |

---

## File Structure
```
chronis/
├── app.js                  ← Express server
├── db.js                   ← MySQL connection pool
├── seed.js                 ← Creates tables + inserts 90 days of mock data
├── .env                    ← Your DB credentials
├── package.json
├── PRODUCT_RATIONALE.md    ← Component 4
├── routes/
│   ├── dashboard.js        ← GET /api/dashboard
│   ├── insights.js         ← GET /api/insights + /api/insights/:id
│   ├── timeline.js         ← GET /api/timeline + /api/timeline/:id
│   └── metrics.js          ← GET /api/metrics
└── public/
    └── index.html          ← Complete frontend (all 3 UI components)
```

## Tech Stack
- **Node.js + Express** — REST API
- **mysql2** — MySQL driver with async/await
- **Chart.js** — 30-day trend chart (loaded via CDN)
- **Vanilla JS** — No framework; lightweight SPA pattern
- **MySQL** — 4 tables: users, behavioral_metrics, insights, timeline_events
