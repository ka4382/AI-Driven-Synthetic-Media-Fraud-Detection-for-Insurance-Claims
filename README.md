# GuardLens AI — Insurance Fraud Detection

> AI-Driven Synthetic Media Fraud Detection for Insurance Claims

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4-000?logo=express)](https://expressjs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🚀 Quick Start

```bash
# Install and run frontend
cd client && npm install && npm run dev
# → http://localhost:5173

# Install and run backend (optional — app works without it via mock data)
cd server && npm install && npm run dev
# → http://localhost:5000
```

> **Frontend works standalone without the backend** — uses `localStorage` as a mock database.

---

## 🔐 Demo Login

| Role | Email | Password | Redirects to |
|------|-------|----------|-------------|
| Customer | alice@demo.com | password | `/dashboard` |
| Admin | admin@demo.com | admin123 | `/admin` |

> Use the **Demo Customer** / **Demo Admin** quick-fill buttons on the login page.

---

## 🧠 Hybrid AI Decision Engine (v2.4.1)

GuardLens AI uses a **two-layer hybrid classification system** — fraud score alone is NOT enough to determine outcome. Metadata anomalies can escalate a low-score claim:

```
IF tamperSignature detected
   OR software == "Photoshop"
   OR metadataConsistency == "Inconsistent"
   OR timestampModified == true

      score > 70  →  "Fraudulent"   🔴  (flagged)
      score ≤ 70  →  "Needs Review" 🟣  (manual review queue)

ELSE

      score > 70  →  "Fraudulent"   🔴  (flagged)
      score 40–70 →  "Suspicious"   🟡  (review queue)
      score < 40  →  "Genuine"      🟢  (auto-approved)
```

### Anomaly Flags
Each analysis produces a `flags[]` array surfaced in the UI:

| Flag | Trigger |
|------|---------|
| 🖌 Photoshop Detected | `exif.software` contains "Photoshop" |
| 🔐 Tamper Signature Found | `exif.tamperedSignature === true` |
| 📋 Metadata Inconsistency | `exif.metadataConsistency === "Inconsistent"` |
| ⏱ Timestamp Modified | `exif.timestampModified === true` |

---

## 📄 Pages (8 total)

| # | Page | Route | Key Features |
|---|------|-------|-------------|
| 1 | **Landing** | `/` | Hero, features, 5-step workflow |
| 2 | **Auth** | `/auth` | Login/Register, role selector, demo buttons |
| 3 | **Customer Dashboard** | `/dashboard` | Animated stat cards, recent claims |
| 4 | **Admin Dashboard** | `/admin` | Recharts donut + bar charts, KPIs |
| 5 | **Submit Claim** | `/submit` | Drag & drop upload, 6-stage AI overlay |
| 6 | **Analysis Result** | `/result/:id` | Gauge, flags, AI Decision Factors, EXIF warnings |
| 7 | **Claim History** | `/history` | Search, filter, sort, paginate |
| 8 | **Admin Panel** | `/admin/claims` | Investigation grid, approve/reject modal |

---

## 📁 Project Structure

```
MediaFraud_proj/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── pages/           # 8 application pages
│       │   ├── LandingPage.jsx
│       │   ├── AuthPage.jsx
│       │   ├── CustomerDashboard.jsx
│       │   ├── AdminDashboard.jsx
│       │   ├── SubmitClaim.jsx
│       │   ├── AnalysisResult.jsx  ← hybrid UI
│       │   ├── ClaimHistory.jsx
│       │   └── AdminPanel.jsx
│       ├── components/      # Navbar, Sidebar, AppLayout, StatCard
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ClaimsContext.jsx   ← hybridClassify engine
│       └── index.css        # Full design system
├── server/                  # Node.js + Express backend
│   ├── routes/
│   │   ├── auth.js          # Register + Login
│   │   ├── claims.js        # CRUD + hybrid AI
│   │   └── stats.js         # Dashboard stats
│   ├── middleware/
│   │   └── auth.js          # JWT verification
│   └── utils/
│       └── aiSimulation.js  ← hybridClassify (backend mirror)
└── docs/
    ├── PROJECT_DOCUMENTATION.md
    └── DEPLOYMENT_GUIDE.md
```

---

## 🎨 Analysis Result Page — What's New

After submitting a claim, the result page shows:

- **Animated SVG gauge** — 0–100 risk score with color-coded arc
- **Verdict badge** — Genuine / Suspicious / Fraudulent / **Needs Review** (new)
- **Escalation banner** — shown when a low score is overridden by metadata signals
- **Red warning box** — "⚠ Metadata inconsistencies detected" + flag pills
- **AI Decision Factors panel** — 5 factors with green/amber/red indicators
- **AI Explanation** — plain-English reasoning auto-generated per result
- **EXIF metadata table** — per-row ⚠ warnings on tampered/modified fields
- **Heatmap overlay** — red bounding boxes on suspected manipulation regions

---

## 📚 Documentation

| File | Contents |
|------|---------|
| [`docs/PROJECT_DOCUMENTATION.md`](docs/PROJECT_DOCUMENTATION.md) | Full architecture, decision engine, API reference, future scope |
| [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) | Vercel + Render + MongoDB Atlas step-by-step |
