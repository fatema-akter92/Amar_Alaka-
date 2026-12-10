<div align="center">

# Amar Alaka (আমার এলাকা)

**Bangladesh Hyper-Local Climate Risk, Drainage & Community Resilience Platform**

![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-0284C7?style=for-the-badge&logo=react&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Django](https://img.shields.io/badge/Backend-Django%206%20%2B%20DRF-0F766E?style=for-the-badge&logo=django&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-0369A1?style=for-the-badge&logo=sqlite&logoColor=white)
![OpenMeteo](https://img.shields.io/badge/Weather-Open--Meteo%20Live%20API-0284C7?style=for-the-badge)

</div>

---

## Project Overview

**Amar Alaka (আমার এলাকা)** is a full-stack, bilingual (**বাংলা / English**) civic-climate web application built to bridge **real-time meteorological & drainage data** with **community ground-truth reporting**, **relief coordination**, and **City Corporation / Union Parishad / UNICEF field actions** across flood- and waterlogging-prone regions of Bangladesh.

Traditional weather apps only show city-wide rainfall forecasts—they do not tell citizens which street has knee-deep water, where an uncovered manhole lies hidden beneath rainwater, which drainage canal is choked with plastic waste, or what official actions local authorities have taken. **Amar Alaka** unifies **23 climate-vulnerable areas across 5 regions of Bangladesh** (Dhaka, Sylhet & Sunamganj, Noakhali & Feni, Chattogram & Cumilla, Kurigram, Sirajganj, Barishal & Satkhira) into a single, accessible, offline-ready platform.

### Platform Showcase

| Executive Climate Risk Dashboard | Live Hazard, Drainage & Google Maps |
| :---: | :---: |
| <img width="100%" alt="Executive Climate Risk Dashboard" src="screenshots/dashboard.png" /> | <img width="100%" alt="Live Hazard, Drainage & Google Maps" src="screenshots/live-map.png" /> |

| City Corp, Union Parishad & UNICEF Hub | Authority Dispatch & Accountability Queue |
| :---: | :---: |
| <img width="100%" alt="City Corp, Union Parishad & UNICEF Hub" src="screenshots/authority.png" /> | <img width="100%" alt="Authority Dispatch & Accountability Queue" src="screenshots/authority-dispatch.png" /> |

| Climate Scenario Simulator & AI Planner | Voice-First Bangla AI & Emergency Hub |
| :---: | :---: |
| <img width="100%" alt="Climate Scenario Simulator & AI Planner" src="screenshots/planner.png" /> | <img width="100%" alt="Voice-First Bangla AI & Emergency Hub" src="screenshots/assistant.png" /> |

| Community Relief & Health Hub | Citizen Vote & Boat Rescue Hub |
| :---: | :---: |
| <img width="100%" alt="Community Relief & Health Hub" src="screenshots/relief.png" /> | <img width="100%" alt="Citizen Vote & Boat Rescue Hub" src="screenshots/civic-hub.png" /> |

---

## Tech Stack & Architecture

| Layer | Technology Used | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React 19**, **TypeScript**, **Vite**, **React Router** | 7-page responsive SPA (`/`, `/map`, `/planner`, `/authority`, `/assistant`, `/relief`, `/civic-hub`) |
| **Styling & Accessibility** | **Tailwind CSS v4** (`@tailwindcss/vite`), **Lucide Icons** | Off-white (`#F8FAFC`), Cyan (`#0891B2`) & Ocean Blue (`#0284C7`) UI + High-Contrast Dark Mode |
| **Backend API** | **Django 6**, **Django REST Framework**, **Token Auth** | REST endpoints for auth, dashboards, hazard reports, authority dispatch, missions & relief |
| **Database** | **SQLite** (`db.sqlite3`) | Pre-seeded with 23 Bangladesh areas, 277+ hazard reports, 46 City Corp/UNICEF missions & 46 relief items |
| **Live Weather** | **Open-Meteo Forecast API** | Real-time temperature, 12h rainfall forecast & precipitation probability (5-min cache + offline fallback) |
| **Maps & Routing** | **Leaflet**, **Google Street/Hybrid Tiles (`hl=bn`)**, **OpenStreetMap** | Keyless interactive hazard & drainage canal map, `My GPS` locator & Google Maps routing |
| **Field Media** | **Local Verified Assets (`public/images/`)** + **HTML5 Camera Upload** | 14 genuine Bangladesh flood/drainage/road photos + direct mobile camera/gallery upload with compression |
| **Offline & Voice** | **Service Worker (`sw.js`)**, **Web Speech API** | Instant snapshot fallback (`< 0.5s` load), Low-Internet Emergency Mode & voice input/read-aloud |

---

## All 7 Platform Panels & Features

1. **Executive Climate Risk Dashboard (`/`):**
   - **Instant Load:** Renders immediately via bundled snapshot data while syncing live backend telemetry in the background.
   - **Composite Risk Score (0–100):** Combines live Open-Meteo rainfall, area drainage capacity, elevation, and active hazards (`Waterlogging`, `Open Manhole`, `Broken Road`, `Garbage / Drain Block`) with clear contributing reasons.
   - **Visual Hazard Guides, Nearest Shelters, Division Overview, Region Resilience Leaderboard & 72-Hour Preparedness Timeline.**
2. **Live Hazard, Drainage & Google Maps (`/map`):**
   - Switchable **Google Street (`hl=bn`)**, **Google Hybrid Satellite**, and **OpenStreetMap** layers without requiring any API key.
   - Displays **Primary Drainage Canals**, **Blocked Tributaries**, **Safe Shelters**, `My GPS` button, category filters, and community verification (`Still There` / `Resolved`).
3. **Climate Scenario Simulator & Dual-Mode AI Action Planner (`/planner`):**
   - **Scenario Simulator:** Adjust rainfall shock, drainage clearance, and response capacity to compare Baseline vs Simulated risk scores (explicitly labeled as an illustrative rule-based simulation).
   - **Dual-Mode AI Action Planner:** Ranks budget-constrained **Civic Actions** (putting life-safety open manholes first) alongside **Community Cleanup Drives** (`Join Cleanup`).
4. **Union Parishad, City Corp & UNICEF Hub (`/authority`):**
   - Dual-role authentication (**Resident** vs **Ward Authority**).
   - **City Corp & UNICEF WASH Missions:** Track and advance Safe Water, Child WASH, and Dengue Fogging drives.
   - **Accountability Dispatch Queue:** Filter hazards (`All`, `Pending`, `Dispatched`, `Resolved`), add official notes, dispatch response teams, and mark cases resolved.
5. **Voice-First Bangla AI, Evidence & Emergency Hub (`/assistant`):**
   - Grounded bilingual Q&A citing live weather and active community reports, with voice input, audio read-aloud, 1-click WhatsApp/Messenger **Alert Card**, **Evidence & Confidence Panel**, and **Offline Preparedness Checklist**.
6. **Community Relief & Health Hub (`/relief`):**
   - **Relief Supply Pledger:** Track and pledge Safe Water, ORS, and Medicine needs.
   - **Flood Health Triage & Volunteer Directory:** First-aid steps for waterborne diarrhea, dengue, and electric shock + filterable Emergency Blood & Rescue Volunteers.
7. **Citizen Vote & Rescue Hub (`/civic-hub`):**
   - **Civic Budget & Work Citizen Vote:** Inspect ward repair budgets and vote on work quality (`Quality OK` / `Flag`).
   - **Family Safety Check-in & Boat Rescue:** Post `Need Boat / Rescue` or `I'm Safe` updates for real-time community response.

---

## Functional vs Planned Transparency

- **Fully Functional:** Dual-role auth, 23-area live Open-Meteo weather integration, 277+ hazard reports with mobile photo upload, community voting, authority dispatch, City Corp/UNICEF missions, relief pledging, climate simulator, action planner, voice assistant, offline caching, and citizen vote/rescue UI.
- **Illustrative / Frontend-State Scope:** The Climate Scenario Simulator uses a transparent rule-based formula rather than a trained hydrological ML model; the Civic Budget Vote & Family Rescue feed in `/civic-hub` and Blood Directory in `/relief` run on interactive client state for instant demonstration.

---

## Demo Login Credentials

Regular Sign Up and Email/Password Login are supported for both roles. For evaluation:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Resident (এলাকাবাসী)** | `judge@amarelaka.com` | `Demo@1234` |
| **Union / Ward Authority (কর্তৃপক্ষ)** | `authority@amarelaka.com` | `Auth@1234` |

---

## How to Run Locally

### Option 1: One-Click Launcher (Windows)
From `d:\Hackathon 2`, run:
```cmd
start.bat
```
Starts both Django (`http://127.0.0.1:8000`) and React (`http://localhost:5173`) and opens your browser.

### Option 2: Manual Setup
**Backend (Django + SQLite):**
```powershell
cd backend
.\venv\Scripts\activate
python manage.py migrate
python manage.py seed_dhaka
python manage.py runserver
```

**Frontend (React + Vite + Tailwind CSS):**
```powershell
cd frontend
npm install
npm run dev
```

---

## AI Tools & Data Attribution
- **AI Coding & Architecture Tools Used:** Google Antigravity, Claude, Brainstroming_Chatgpt.
- **Data & Media Sources:** Open-Meteo Weather API, Google Maps, OpenStreetMap, Wikimedia Commons (verified Bangladesh flood, drainage, and infrastructure photographs).
