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

## Overview

**Amar Alaka (আমার এলাকা)** is a full-stack, bilingual (**বাংলা / English**) civic-climate web application built to bridge **real-time meteorological & drainage data** with **community ground-truth reporting** and **Union Parishad / Ward Authority action** across flood- and waterlogging-prone regions of Bangladesh.

Instead of relying solely on generic city-wide weather forecasts, Amar Alaka combines live rainfall data, drainage capacity, citizen photo reports (waterlogging depth, open manholes, broken roads, clogged drainage canals), and official ward-level dispatch into one unified decision-support system.

---

## Tech Stack & Architecture

| Layer | Technology Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | **React 19**, **TypeScript**, **Vite**, **React Router** | Multi-page SPA (`/`, `/map`, `/planner`, `/authority`, `/assistant`) |
| **Styling & Design** | **Tailwind CSS v4** (`@tailwindcss/vite`), **Lucide Icons** | Off-white (`#F8FAFC`) + Cyan (`#0891B2`) + Ocean Blue (`#0284C7`) UI, High-Contrast & `A+` Accessibility modes |
| **Backend API** | **Django 6**, **Django REST Framework**, **Token Auth** | REST APIs for risk scoring, simulation, action planning, auth & authority dispatch |
| **Database** | **SQLite** (`db.sqlite3`) | Stores 23 Bangladesh areas, 184+ hazard reports, shelters, cleanups & user profiles |
| **Live Weather** | **Open-Meteo Forecast API** | Real-time temperature, 12h rainfall forecast & precipitation probability (with 5-min cache + offline fallback) |
| **Maps & Routing** | **Leaflet + OpenStreetMap**, **Esri Satellite**, **Google Maps** | Interactive hazard & drainage canal map, satellite toggle, keyless Google Maps embed & walking directions |
| **Field Photography** | **Wikimedia Commons** + **HTML5 Camera/File Upload** | Genuine Bangladesh flood/drainage photos + direct mobile camera/gallery upload with client-side compression |
| **Offline & Voice** | **Service Worker (`sw.js`)**, **Web Speech API** | Low-Internet Emergency Mode cache + voice input & audio read-aloud |

---

## Core Capabilities

1. **Nationwide Climate Risk Dashboard (`/`)**:
   - Covers **23 flood & waterlogging hotspots** across **Dhaka, Sylhet & Sunamganj, Noakhali & Feni, Chattogram & Cumilla, Kurigram, Sirajganj, Barishal & Satkhira**.
   - Computes a transparent **Composite Risk Score (0–100)** from live rainfall, drainage capacity, elevation, and verified hazard reports.
   - Displays a **Division-by-Division Climate Overview** and **On-Ground Visual Reports**.
2. **Live Hazard, Drainage & Google Maps (`/map`)**:
   - Interactive map with **Primary Drainage Canals & Blocked Tributaries**, **4 Hazard Categories** (`Waterlogging`, `Open Manhole`, `Broken Road`, `Clogged Drain / Garbage`), **Safe Shelters**, and **Street / Satellite / Keyless Google Maps** modes.
   - Community verification voting (`Still There` vs `Resolved`) and direct Google Maps walking directions.
3. **What-if Climate Simulator & Dual-Mode AI Action Planner (`/planner`)**:
   - Simulates how rainfall changes, drain/garbage clearance, and response resources affect area risk (explicitly labeled as an illustrative rule-based simulation).
   - Generates **Civic Budget Priorities** (putting life-safety open manholes first) and **Community Micro-Actions** with working `Join Cleanup` volunteer tracking, plus a **Bangladesh Region Resilience Leaderboard**.
4. **Union Parishad / Ward Authority Action Center (`/authority`)**:
   - Dual-role authentication (**Resident** vs **Union Parishad / Ward Authority**).
   - Authority accounts can inspect the triage queue, add official action notes, **Dispatch Teams**, and **Mark Resolved** in real time.
5. **Voice-First Bangla Assistant, Evidence Panel & Emergency Hub (`/assistant`)**:
   - Grounded bilingual Q&A citing live Open-Meteo data and active community reports, with Web Speech API voice input, audio read-aloud, 1-click WhatsApp/Messenger **Alert Card**, **Evidence & Confidence Panel**, and **Offline Emergency Checklist** (`999`, `16163`, `16162`, `16263`, `1090`).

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
From the project root (`d:\Hackathon 2`), run:
```cmd
start.bat
```
This automatically starts both the Django backend (`http://127.0.0.1:8000`) and React frontend (`http://localhost:5173`) and opens your browser.

### Option 2: Manual Terminal Setup

**1. Backend (Django + SQLite)**
```powershell
cd backend
.\venv\Scripts\activate
python manage.py migrate
python manage.py seed_dhaka
python manage.py runserver
```

**2. Frontend (React + Vite + Tailwind CSS)**
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## AI Tools & Data Attribution
- **AI Coding & Architecture Tools Used:** Google Antigravity, Gemini brainstroming Chatgpt.
- **Data & Media Sources:** Open-Meteo Weather API, OpenStreetMap, Google Maps, Wikimedia Commons (genuine Bangladesh flood, drainage, and infrastructure photographs).
