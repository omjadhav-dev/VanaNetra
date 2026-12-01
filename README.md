# 🌿 VANA-NETRA
### वन नेत्र — *Forest Eye*

> **Geospatial Deforestation Monitoring & Alert Management Platform**
>
> An end-to-end geospatial intelligence system that detects, tracks, and manages deforestation events across monitored forest regions in India — combining an AI-powered change-detection pipeline with a role-gated web application for environmental accountability.

---

<!-- Badges -->
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-Academic-blueviolet)

---

## 📸 Screenshots

| Alert Operations | Geospatial Intelligence Map |
|:---:|:---:|
| ![Alert Operations](public/alert-operations.png) | ![Geospatial Map](public/geospatial-map.png) |

| Loss Trends & Analytics | Satellite Semantic Analysis |
|:---:|:---:|
| ![Loss Trends](public/loss-trends.png) | ![Satellite Analysis](public/satellite-analysis.png) |

| Legal Audit Reports | |
|:---:|:---:|
| ![Legal Audit Reports](public/legal-audit-reports.png) | |

---

## 📌 Table of Contents

- [Screenshots](#-screenshots)
- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Models](#database-models)
- [User Roles](#user-roles)
- [AI Microservice](#ai-microservice)
- [Satellite Pipeline](#satellite-pipeline)

---

## Overview

VANA-NETRA provides a unified toolkit for forestry officials and citizens:

- **Automated deforestation detection** via a SegFormer-based semantic segmentation model with NDVI pre-screening
- **Scheduled satellite surveillance** — a daily cron job fetches real Sentinel-2 imagery from Copernicus Data Space, compares it with the previous baseline using AI, and auto-creates alerts
- **Zone Monitor** — a per-region dashboard widget showing live Sentinel-2 image pairs, monitoring schedule, and a manual trigger for on-demand analysis
- **Geospatial alerting** with severity scoring, confidence metrics, and legal zone verification
- **Officials-only dashboard** for triaging alerts through a structured audit-trail workflow
- **Public-facing interface** for citizens to submit reports, explore the map, and view transparency data
- **Legal-grade PDF exports** and a transparency dashboard for accountability and governance

---

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                         Client                             │
│         React 19 + Vite + Tailwind CSS v4                  │
│   Leaflet/OpenStreetMap · Recharts · Redux Toolkit         │
└───────────────────────┬────────────────────────────────────┘
                        │ REST
┌───────────────────────▼────────────────────────────────────┐
│               Node.js / Express API  (v2.2.0)              │
│  Auth · Alerts · Regions · Reports · Snapshots             │
│  Dashboard · Analysis · Admin · Legal Zones                │
│                                                            │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Satellite Cron  (node-cron · 06:00 AM IST daily)  │  │
│  │  → Sentinel Hub API → AI Microservice → Alert DB   │  │
│  └─────────────────────────────────────────────────────┘  │
└──────────┬────────────────────────────┬────────────────────┘
           │ Mongoose                   │ HTTP (node-fetch)
┌──────────▼─────────┐    ┌─────────────▼──────────────────┐
│   MongoDB Atlas    │    │    Python AI Microservice       │
│   7 collections    │    │  Flask · SegFormer · PyTorch    │
└────────────────────┘    │  /predict  /predict-sentinel    │
                          │  /predict-batch  /health        │
                          └─────────────────────────────────┘
                                        ▲
                          ┌─────────────┴──────────────────┐
                          │  Copernicus Data Space          │
                          │  Sentinel-2 L2A via Process API │
                          └────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS v4, Redux Toolkit |
| **Maps** | Leaflet.js, React-Leaflet, OpenStreetMap |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **PDF Export** | jsPDF, html2canvas |
| **Backend** | Node.js, Express 4 |
| **Scheduler** | node-cron |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Auth** | JWT (jsonwebtoken), bcryptjs |
| **File Upload** | Multer |
| **Email** | Nodemailer (Gmail) |
| **PDF Generation** | PDFKit |
| **Satellite Data** | Copernicus Data Space — Sentinel-2 L2A via Sentinel Hub Process API |
| **AI Microservice** | Python, Flask, HuggingFace Transformers |
| **Model** | `nvidia/segformer-b5-finetuned-ade-640-640` |
| **ML Libraries** | PyTorch, scikit-learn, Pillow, NumPy |

---

## Features

### 🛰️ Automated Satellite Pipeline
- A `node-cron` job runs every day at **06:00 AM IST**
- Fetches real **Sentinel-2 L2A** imagery from the Copernicus Data Space Process API for each active forest region
- Compares current imagery against the stored baseline using the AI microservice
- Auto-creates deforestation alerts with legal zone classification when vegetation loss is detected
- Critical alerts trigger immediate email notifications to jurisdiction officials
- Snapshot rotation: the "after" image is promoted to the new "before" baseline after each cycle

### 🌍 Zone Monitor
- Per-region dashboard panel showing live **Sentinel-2 image pairs** (before / after)
- Displays monitoring schedule: last analysis, next scheduled run, interval, and status (On schedule / Due / Awaiting baseline)
- Detects and labels **cloud-covered tiles** (blank/dark tiles identified by average brightness check)
- **Manual Trigger** — officials can fire an on-demand pipeline run that tries up to 4 different date windows to find a cloud-free tile

### 🗺️ Geospatial Map
- Interactive Leaflet/OpenStreetMap map with alert markers
- GeoJSON polygon overlays for monitored regions and legal protection zones
- Spatial querying with `2dsphere` indexes (MongoDB)

### 🤖 AI-Powered Analysis
- Upload before/after satellite imagery for automated deforestation detection
- SegFormer semantic segmentation identifies vegetation loss using ADE20K vegetation class IDs
- **NDVI pre-screening** skips the heavy model when no meaningful vegetation change is detected
- Returns `lossPercentage`, `affectedAreaHectares`, `confidenceScore`, per-image confidence, pixel counts, and K-Means clustered deforestation hotspots
- Supports three endpoints: `/predict` (manual upload), `/predict-sentinel` (pipeline), `/predict-batch`

### 🚨 Alert Management
- Auto-derived severity levels: `Low` / `Medium` / `High` / `Critical` (based on loss percentage thresholds)
- Sensitivity-weighted severity scoring per region (`sensitivityWeight` field)
- Sources: `satellite-pipeline`, `citizen-report`, `manual-entry`
- Legal status tagging: `legal` / `illegal` / `unverified` against seeded legal zone boundaries

### 📋 Audit-Trail Workflow
- Structured 5-stage status flow: `Pending → Under Review → Verified → Action Taken → Resolved`
- Every status transition is appended to an immutable `statusHistory` array — never mutated
- Denormalized `changedByLabel` preserves attribution even after user deletion

### 📊 Officials Dashboard
- KPIs: total alerts, active regions, pending/resolved counts, area affected
- **Satellite Monitor Status widget** — fleet view of all zones (on-schedule / due / pending baseline counts + last pipeline run time)
- Filterable alert table with assignment, severity, and status views
- Role-gated: accessible only to `Official` and `Admin` roles

### 📈 Trends
- Time-series charts of vegetation loss per region (line + bar charts via Recharts)
- Region-filter with rising / decreasing / stable trend indicators

### 🔍 Transparency Dashboard
- Public-facing view of aggregated deforestation metrics by region
- Publicly visible alerts only (`isPubliclyVisible: true`)

### 📄 Legal-Grade PDF Reports
- Server-side PDF generation with PDFKit
- Client-side PDF export with jsPDF + html2canvas
- Certifications section backed by the `statusHistory` audit trail

### 📸 Map Snapshots
- Capture geotag-stamped map states and link them to alerts or reports
- Snapshots are also used as the before/after satellite image store for the pipeline

### 🔔 Email Notifications
- Nodemailer integration for alert assignment, status updates, and critical satellite alerts

### 👥 Citizen Reports
- Public users can submit deforestation reports with photographic evidence (Multer upload)
- Reports enter the same alert workflow for official review

---

## Project Structure

```
VANA-NETRA/
├── frontend/                    # React + Vite SPA
│   └── src/
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Maps.jsx
│       │   ├── Alerts.jsx
│       │   ├── Analyze.jsx
│       │   ├── Dashboard.jsx
│       │   ├── TransparencyDashboard.jsx
│       │   ├── Reports.jsx
│       │   ├── Trends.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   └── Profile.jsx
│       ├── components/
│       │   ├── Header.jsx
│       │   ├── Footer.jsx
│       │   ├── ZoneMonitor.jsx      # Sentinel-2 imagery viewer + manual trigger
│       │   ├── MonitorStatusWidget.jsx  # Fleet-level satellite status
│       │   └── RegionSelect.jsx
│       ├── layout/              # MainLayout
│       └── lib/api.js           # Fetch client
│
├── backend/                     # Express API
│   ├── server.js
│   ├── config/db.js
│   ├── middleware/auth.js       # JWT guard
│   ├── models/
│   │   ├── Alert.js             # Core model with audit trail
│   │   ├── Region.js            # GeoJSON regions + sensitivity + monitoring interval
│   │   ├── User.js              # Role-based users
│   │   ├── Snapshot.js          # Before/after satellite image store
│   │   ├── Report.js
│   │   ├── LegalZone.js
│   │   └── AuditLog.js
│   ├── controllers/             # Business logic per domain
│   ├── routes/                  # Express routers
│   ├── jobs/
│   │   └── satelliteCron.js     # Daily 06:00 AM IST pipeline scheduler
│   ├── services/
│   │   └── sentinelService.js   # Copernicus Data Space / Sentinel Hub client
│   ├── utils/
│   │   ├── audit.js
│   │   ├── emailService.js
│   │   └── verifyLegalZone.js
│   └── seed/
│       ├── seed.js
│       └── seedForestRegions.js
│
└── ai_service/                  # Python Flask microservice
    ├── app.py                   # SegFormer inference — /predict, /predict-sentinel, /predict-batch
    └── requirements.txt
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- Python ≥ 3.10
- MongoDB Atlas URI (or local MongoDB)
- Copernicus Data Space account (for live Sentinel-2 imagery — [register free](https://dataspace.copernicus.eu/))

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/VANA-NETRA.git
cd VANA-NETRA
```

### 2. Start the Backend

```bash
cd backend
npm install
# Create .env (see Environment Variables section)
npm run dev        # nodemon server.js on :5000
```

Seed legal zone and region data:
```bash
npm run seed
node seed/seedForestRegions.js
```

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev        # Vite dev server on :5173
```

### 4. Start the AI Microservice

```bash
cd ai_service
pip install -r requirements.txt
python app.py      # Flask on :5001
```

> The SegFormer model downloads automatically from HuggingFace on first run (~500 MB).

---

## Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=<your-mongodb-atlas-uri>
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
AI_SERVICE_URL=http://localhost:5001

# Copernicus Data Space (Sentinel Hub) credentials
SENTINEL_CLIENT_ID=<your-copernicus-client-id>
SENTINEL_CLIENT_SECRET=<your-copernicus-client-secret>

EMAIL_SERVICE=gmail
EMAIL_USER=<your-gmail>
EMAIL_PASS=<gmail-app-password>
```

---

## API Reference

| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Login, returns JWT |
| `GET` | `/api/regions` | Public | List all monitored regions |
| `GET` | `/api/alerts` | Official/Admin | List and filter alerts |
| `POST` | `/api/alerts` | Public | Submit a citizen report |
| `PATCH` | `/api/alerts/:id/status` | Official/Admin | Advance alert status (audit-logged) |
| `GET` | `/api/dashboard/summary` | Official/Admin | KPI summary for the dashboard |
| `GET` | `/api/dashboard/trends` | Public | Time-series vegetation loss data |
| `GET` | `/api/dashboard/monitor-status` | Official/Admin | Fleet-level satellite monitoring status |
| `POST` | `/api/analysis` | Public | Run AI change detection on uploaded images |
| `GET` | `/api/reports` | Official/Admin | List generated reports |
| `POST` | `/api/reports` | Official/Admin | Generate a PDF report |
| `GET` | `/api/snapshots` | Official/Admin | List map snapshots |
| `POST` | `/api/snapshots` | Official/Admin | Save a map snapshot |
| `GET` | `/api/snapshots/region/:regionId` | Official/Admin | Get before/after snapshot pair for a region |
| `POST` | `/api/snapshots/trigger/:regionId` | Official/Admin | Manually trigger satellite pipeline for a region |
| `GET` | `/api/legal-zones` | Public | List legal protection zones |
| `GET` | `/api/admin/users` | Admin | Manage users |
| `GET` | `/api/health` | Public | Service health check |

---

## Database Models

| Model | Description |
|---|---|
| `Alert` | Core deforestation event with severity scoring, legal status, sensitivity-weighted score, and full `statusHistory` audit trail |
| `Region` | Monitored forest region with GeoJSON `center` (Point) and optional `boundary` (Polygon), `sensitivityWeight`, `monitoringIntervalDays`, and `lastAnalyzedAt` |
| `User` | Account with roles (`Public`, `Official`, `Admin`) and assigned jurisdiction regions |
| `Snapshot` | Satellite image (before/after) linked to a region and optionally to an alert; used by the satellite pipeline |
| `Report` | Generated PDF report referencing alerts, regions, and audit trail |
| `LegalZone` | Protected zone boundary used for legal/illegal classification of alerts |
| `AuditLog` | System-level action log for admin and pipeline auditing |

---

## User Roles

| Role | Capabilities |
|---|---|
| `Public` | Submit citizen reports, view map, use AI analysis tool, view transparency dashboard |
| `Official` | All public access + full alerts dashboard, status workflow, Zone Monitor, snapshot and report management |
| `Admin` | All official access + user management, system-wide admin controls |

---

## AI Microservice

**Base URL:** `http://localhost:5001`

### Endpoints

| Method | Route | Description |
|---|---|---|
| `POST` | `/predict` | Manual before/after upload — returns loss metrics + result image |
| `POST` | `/predict-sentinel` | Called by the satellite pipeline with Sentinel-2 tiles |
| `POST` | `/predict-batch` | Batch inference for multiple image pairs |
| `GET` | `/health` | Health check |

### Pipeline (per `/predict` and `/predict-sentinel`)

1. **NDVI pre-screen** — compute an approximate NDVI delta from the RGB images; if the delta is below `NDVI_CHANGE_THRESHOLD` (0.03), skip the heavy model and return a no-change result
2. Load both images into `nvidia/segformer-b5-finetuned-ade-640-640`
3. Extract vegetation probability masks using ADE20K vegetation class IDs (`grass=4`, `plant=17`, `tree=72`) with a `0.45` confidence threshold
4. Compute pixel-level forest loss between before/after masks
5. Run K-Means clustering (up to 32 clusters) to identify discrete deforestation hotspots
6. Return `lossPercentage`, `affectedAreaHectares`, `confidenceScore`, per-image confidence values, pixel counts, NDVI delta, and clustered `hotspots` as GeoJSON-ready coordinates

---

## Satellite Pipeline

The pipeline runs automatically at **06:00 AM IST daily** via `node-cron` and can also be triggered manually from the Zone Monitor UI.

**Per-region flow:**

```
1. No baseline snapshot?
   → Fetch Sentinel-2 tile (up to 4 date windows for cloud avoidance)
   → Save as "before" snapshot → Done (wait for next cycle)

2. Baseline exists + monitoring interval elapsed?
   → Fetch new Sentinel-2 "after" tile
   → Call /predict-sentinel on AI microservice (with NDVI pre-screen)
   → If loss detected:
       → Verify legal zone
       → Legal cut  → audit log only, no alert
       → Illegal    → create Alert, notify officials if Critical
   → Promote "after" snapshot to new "before" baseline
   → Update region.lastAnalyzedAt

3. Interval not yet elapsed?
   → Skip, log days remaining
```

Sentinel-2 imagery is fetched from **Copernicus Data Space** via the Sentinel Hub Process API (`https://sh.dataspace.copernicus.eu/api/v1/process`). Access tokens are cached and refreshed automatically.

---

## License

This project was developed as part of an academic portfolio at **K. J. Somaiya Institute of Technology**.