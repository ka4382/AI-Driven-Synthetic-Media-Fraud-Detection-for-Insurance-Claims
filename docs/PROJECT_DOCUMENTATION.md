# GuardLens AI — Project Documentation

## Project Overview

**GuardLens AI** is an enterprise-grade web application for **AI-Driven Synthetic Media Fraud Detection in Insurance Claims**. It enables insurance carriers and investigators to automatically analyze submitted media evidence (images, videos) for signs of digital manipulation, deepfakes, and falsified metadata — generating a real-time fraud risk score, anomaly flag set, and a plain-English AI explanation for each decision.

---

## Problem Statement

Insurance fraud costs the global industry over **$80 billion annually**. A growing portion involves **synthetic media** — AI-generated or digitally manipulated images and videos submitted as "evidence" to support fraudulent claims. Traditional manual review processes are:

- **Slow** (average 14-day review cycle)
- **Costly** (requires human SIU investigators)
- **Incomplete** — score-only systems miss low-score claims with tampered metadata
- **Ineffective** against deepfakes and EXIF-level manipulation
- **Inconsistent** in fraud assessment criteria

---

## Objectives

1. **Automate** forensic analysis of claim media using AI
2. **Apply hybrid classification** that considers both visual scores and metadata signals
3. **Escalate** low-score claims that show metadata tampering — preventing "Genuine" misclassification
4. **Standardize** fraud risk scoring (0–100 scale) across all claims
5. **Accelerate** legitimate claim approvals by routing only high-risk cases to investigators
6. **Provide** transparent, court-admissible AI analysis reports with per-factor explanations
7. **Enable** real-time dashboard monitoring for investigators

---

## Architecture

```
┌─────────────────┐    HTTP/REST    ┌──────────────────┐    In-Memory/DB    ┌──────────┐
│   React Frontend│ ◄─────────────► │  Express Backend  │ ◄─────────────────► │  Store   │
│   (Vite, :5173) │                 │   (Node, :5000)   │                    │  (Mock)  │
└─────────────────┘                 └──────────────────┘                    └──────────┘

Frontend Context Layer (Mock DB — persisted in localStorage):
  ├── AuthContext.jsx       — JWT auth, user role, session
  └── ClaimsContext.jsx     — hybridClassify(), runAIAnalysis(), EXIF generation, claim CRUD
```

> The frontend is fully functional without the backend running. All AI simulation, claims storage, and authentication fall back to `localStorage`.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | React | 18 |
| Build Tool | Vite | 6.x |
| CSS | Tailwind CSS | v4 |
| Animations | Framer Motion | 12.x |
| Charts | Recharts | 2.x |
| Icons | Lucide React | Latest |
| HTTP Client | Axios | 1.x |
| Routing | React Router DOM | 7.x |
| File Upload | React Dropzone | 14.x |
| Notifications | React Hot Toast | 2.x |
| Backend | Node.js + Express | 18+ / 4.x |
| Auth | JWT (jsonwebtoken) | 9.x |
| Password Hashing | bcryptjs | 2.x |

---

## Features

### Customer Features
- 🔐 Role-based authentication (Customer / Admin)
- 📤 Drag & drop media upload (images + videos, up to 50MB)
- 🤖 6-stage AI forensic analysis with animated loading overlay
- 📊 Animated fraud risk gauge (0–100%)
- 🏷 Verdict label: Genuine / Suspicious / Fraudulent / **Needs Review**
- 🚩 Anomaly flag pills displayed inline on result page
- 🧠 AI-generated plain-English explanation of the decision
- 🔍 EXIF metadata viewer with per-row tamper warnings
- 🟥 Heatmap overlay on suspected manipulation regions
- 📋 Claim history with search, filter, sort, and pagination

### Admin / Investigator Features
- 📈 Real-time fraud statistics dashboard
- 🥧 Recharts donut (risk distribution) + bar (monthly trend) charts
- ⚡ Flagged claims investigator grid with risk score circles
- 🔍 Detailed claim investigation modal with evidence preview
- ✅ Approve / Reject with investigator notes
- 🔔 Toast notifications for all actions

---

## Hybrid Decision Engine

> **Version 2.4.1** — introduced in the April 2026 update.

The previous system classified claims using only the raw fraud score. This was inadequate because:
- A score of 31% would return "Genuine" even if Photoshop was used
- Metadata tampering (timestamp modification, EXIF inconsistency) was ignored in the final label

### New Classification Logic

```
hybridClassify(score, exif):

  photoshopDetected  = exif.software contains "Photoshop"
  tampered           = exif.tamperedSignature === true
  metaInconsistent   = exif.metadataConsistency === "Inconsistent"
  timestampModified  = exif.timestampModified === true

  anyAnomalySignal   = (tampered OR photoshopDetected OR metaInconsistent OR timestampModified)

  IF anyAnomalySignal:
      score > 70  →  "Fraudulent"    (auto-flagged)
      score ≤ 70  →  "Needs Review"  ← overrides "Genuine" even at score = 31

  ELSE:
      score > 70  →  "Fraudulent"
      score ≥ 40  →  "Suspicious"
      score < 40  →  "Genuine"
```

### Test Case (Verified)

| Input | Old Output | New Output |
|-------|-----------|-----------|
| `score=31, Photoshop=true, tamper=true` | ✅ Genuine *(incorrect)* | ✅ Needs Review *(correct)* |
| `score=82, no anomalies` | Fraudulent | Fraudulent |
| `score=55, no anomalies` | Suspicious | Suspicious |
| `score=20, no anomalies` | Genuine | Genuine |
| `score=20, metadata inconsistent` | Genuine *(incorrect)* | Needs Review *(correct)* |

### Anomaly Flags

Each analysis produces a `flags[]` array attached to `aiDetails`:

| Flag | Trigger Condition |
|------|------------------|
| 🖌 `Photoshop Detected` | `exif.software` contains "photoshop" (case-insensitive) |
| 🔐 `Tamper Signature Found` | `exif.tamperedSignature === true` |
| 📋 `Metadata Inconsistency` | `exif.metadataConsistency === "Inconsistent"` |
| ⏱ `Timestamp Modified` | `exif.timestampModified === true` |

### Status Mapping (Database)

| Hybrid Label | DB Status | Queue |
|-------------|-----------|-------|
| Fraudulent | `flagged` | Admin auto-flags |
| Needs Review | `review` | Manual review queue |
| Suspicious | `review` | Manual review queue |
| Genuine | `approved` | Auto-approved |

---

## AI Workflow (Complete Pipeline)

```
┌─────────────────────────────────────────────────────────────┐
│  Media Upload (image / video, up to 50MB)                   │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  6-Stage Forensic Analysis (UI overlay, animated)           │
│  Stage 1: EXIF Metadata Extraction                          │
│  Stage 2: Error Level Analysis (ELA)                        │
│  Stage 3: Clone Stamp Detection                             │
│  Stage 4: DCT Coefficient Analysis                          │
│  Stage 5: Noise Profile Consistency                         │
│  Stage 6: Risk Score Generation (0–100)                     │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  HYBRID CLASSIFICATION (hybridClassify)                     │
│  Inputs: fraudScore + EXIF metadata signals                 │
│                                                             │
│  Anomaly flags detected?                                    │
│    YES → score > 70 → "Fraudulent"  (flagged)              │
│          score ≤ 70 → "Needs Review" (review queue)         │
│    NO  → score > 70 → "Fraudulent"  (flagged)              │
│          40–70      → "Suspicious"  (review queue)          │
│          < 40       → "Genuine"     (auto-approved)         │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  Result Stored (localStorage / MongoDB)                     │
│  - fraudScore, fraudLabel, flags[], explanation             │
│  - exif with timestampModified, metadataConsistency         │
│  - heatmapRegions[], decisionFactors{}                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Analysis Result Page — UI Sections

| Section | Shown when | Description |
|---------|-----------|-------------|
| **Fraud Risk Gauge** | Always | Animated SVG half-circle, color matches verdict |
| **Verdict Badge** | Always | Genuine / Suspicious / Fraudulent / Needs Review |
| **Escalation Banner** | `escalatedByMetadata = true` | Purple banner: "Low Risk Score but High Anomaly Signals → Escalated to Review" |
| **Warning Box + Flag Pills** | `flags.length > 0` | Red box: "⚠ Metadata inconsistencies detected" + colored flag pills |
| **AI Decision Factors** | Always | 5 factors: Risk Score, Metadata Status, Tamper Detection, Software Analysis, Timestamp Integrity |
| **AI Explanation** | Always | Auto-generated plain-English reasoning text |
| **EXIF Metadata Table** | When `aiDetails.exif` exists | Per-row ⚠ warnings on flagged fields with sub-badge descriptions |
| **Heatmap Overlay** | When `heatmapRegions.length > 0` | Toggleable red bounding boxes on suspected manipulation areas |

---

## UI Design System

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Primary (AI blue) | `#00d4ff` | CTAs, links, highlights |
| Fraud Red | `#ff3b3b` | Risk indicators, fraud alerts |
| Safe Green | `#00ff88` | Approved, low-risk |
| Suspicious Amber | `#ffaa00` | Medium-risk, pending |
| Needs Review Purple | `#a78bfa` | Escalated-by-metadata classification |
| Background | `#030712` | Page backgrounds |
| Card BG | `rgba(255,255,255,0.04)` | Glassmorphism cards |

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: 800–900 weight, negative letter-spacing
- **Body**: 15px, 1.6 line-height

### Design Patterns
- **Glassmorphism**: `backdrop-filter: blur(20px)` + translucent backgrounds
- **Neon glow**: CSS `box-shadow` using primary/fraud color
- **Micro-animations**: Framer Motion page transitions, hover effects, flag pill entrance
- **Count-up**: Animated number counters on stat cards

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Register new user |
| POST | `/api/auth/login` | None | Login, return JWT |
| GET | `/api/claims` | JWT | Get own claims (customer) or all (admin) |
| POST | `/api/claims` | JWT | Submit claim — runs hybrid AI analysis |
| GET | `/api/claims/:id` | JWT | Get single claim with full `aiDetails` |
| PUT | `/api/claims/:id/review` | Admin JWT | Approve or reject claim with notes |
| GET | `/api/stats` | JWT | Dashboard statistics |
| GET | `/health` | None | Server health check |

### POST `/api/claims` — Response shape (includes new fields)

```json
{
  "id": "CLM-1234",
  "fraudScore": 31,
  "fraudLabel": "Needs Review",
  "flags": ["Photoshop Detected", "Tamper Signature Found"],
  "status": "review",
  "aiDetails": {
    "score": 31,
    "label": "Needs Review",
    "flags": ["Photoshop Detected", "Tamper Signature Found"],
    "explanation": "This claim has a low AI fraud score of 31%...",
    "decisionFactors": {
      "riskScore": 31,
      "metadataStatus": "Inconsistent",
      "tamperDetected": true,
      "photoshopDetected": true,
      "timestampModified": true,
      "escalatedByMetadata": true
    },
    "exif": { "timestampModified": true, ... }
  }
}
```

---

## Key Files Reference

| File | Role |
|------|------|
| `client/src/context/ClaimsContext.jsx` | `hybridClassify()`, `generateFakeEXIF()`, `runAIAnalysis()`, `generateExplanation()` |
| `client/src/pages/AnalysisResult.jsx` | Verdict badge, escalation banner, flags UI, AI Decision Factors panel |
| `client/src/pages/SubmitClaim.jsx` | Label-to-status mapping using hybrid output |
| `server/utils/aiSimulation.js` | Backend mirror of `hybridClassify()` and `simulateAIAnalysis()` |
| `server/routes/claims.js` | Uses `aiResult.dbStatus` from hybrid engine |

---

## Future Scope

1. **Real AI Model Integration**: Replace simulation with PyTorch/TensorFlow deepfake models (FaceForensics++, EfficientNet)
2. **MongoDB Atlas**: Persistent database with claim history, audit logs, and flag history
3. **S3 Media Storage**: Secure encrypted storage for claim evidence
4. **Email Notifications**: SendGrid for claim status updates (approved/flagged)
5. **PDF Report Generation**: Court-admissible fraud analysis reports with flag details
6. **Multi-file Upload**: Support multiple images per claim
7. **Video Frame Analysis**: Per-frame deepfake detection for video claims
8. **Blockchain Audit Trail**: Immutable claim analysis records
9. **Mobile App**: React Native companion app
10. **Two-Factor Auth**: TOTP/SMS for admin accounts
11. **Confidence Calibration**: Trained model to reduce false-positive "Needs Review" escalations

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Customer | alice@demo.com | password |
| Admin | admin@demo.com | admin123 |

> Use the **Demo Customer** / **Demo Admin** buttons on the login page for instant autofill.

---

## Changelog

### v2.4.1 — April 2026
- ✅ Introduced `hybridClassify()` function (frontend + backend)
- ✅ Added `"Needs Review"` verdict label + purple UI styling
- ✅ Added `flags[]` anomaly array to all AI results
- ✅ Added escalation banner for low-score / high-anomaly claims
- ✅ Added `generateExplanation()` for plain-English AI reasoning
- ✅ Added **AI Decision Factors** panel (5 factors with colored icons)
- ✅ Added per-row EXIF warnings with contextual sub-badges
- ✅ Fixed status derivation to use label-to-status map (not raw score)
- ✅ Added `timestampModified` field to EXIF output
- ✅ Heatmap now shows regions even for low-score claims when flags present

### v2.0.0 — Initial Build
- Core scaffold, 8 pages, basic AI simulation (score-only)
