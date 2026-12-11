# KumbhSetu (कुंभसेतु) • Complete Project Documentation
### Smart Kumbh Mela Digital Identity, Family Safety & Crowd Assistance Platform
**Event Focus:** Nashik–Trimbakeshwar Mahakumbh 2027 (Adaptable for large-scale public congregations)  
**Document Classification:** Official Executive Technical & Functional Documentation for Client Presentation  
**Date:** November 2026 | **Version:** 2.4.0 (Production Ready)  

---

## 1. Executive Summary & Value Proposition

### 1.1 The Mega-Congregation Challenge
During the **Nashik–Trimbakeshwar Kumbh Mela**, over **40+ million pilgrims** gather across sacred sectors:
- **Ram Kund & Panchavati** (Nashik Sacred Ghats)
- **Kushavarta Kund** (Trimbakeshwar Jyotirlinga Sector)
- **Tapovan Sadhu Gram** (Ascetic Camps & Akharas)
- **Godavari Sangam** (River Confluence Zones)

In this environment of dense human movement, noise levels exceeding 95dB, and cellular network congestion, family members—especially children and elderly pilgrims—can become separated in seconds. Traditional paper wristbands get lost, manual loudspeaker announcements take hours, and lack of verified digital identity delays reunification.

### 1.2 The KumbhSetu Solution
**KumbhSetu** is an enterprise-grade digital welfare and crowd assistance platform connecting:
1. **Pilgrim Families:** Unified family identity under a single **Family Super ID** (`KS-FAM-000101`) with individual **Visitor Badges** (`KS-VIS-000101-02`) equipped with cryptographic QR tokens.
2. **Central Command (Super Admin):** Real-time crowd telemetry, incident dispatch, system audits, and macro announcements.
3. **Sector Department Heads:** Dedicated consoles for Police, Emergency Response, Medical, Registration, and Grievance management.
4. **Field Security Officers & Volunteers:** Mobile-first investigation dashboard with QR badge scanning, GPS-enabled SOS tracking, and missing person resolution queues.

---

## 2. Complete Technology Stack & Specifications

KumbhSetu is built on modern, cloud-native, high-performance open-source technologies designed for rapid scalability and zero recurring external software licensing fees.

### 2.1 Frontend Tier (Client Interface)
| Technology | Version | Purpose & Architectural Role |
| :--- | :--- | :--- |
| **React** | `v18.3.1` | Declarative, component-driven Single Page Application (SPA). |
| **TypeScript** | `v5.7.3` | End-to-end type safety, eliminating runtime state errors. |
| **Vite** | `v6.1.0` | Ultra-fast development server, optimized ESM bundling and minification. |
| **Tailwind CSS** | `v3.4.17` | Responsive, mobile-first design system with custom Vedic Kumbh palette. |
| **Lucide React** | `v0.475.0` | Clean, accessible iconography across all dashboards. |
| **React Router** | `v6.29.0` | Client-side routing with role-based protected route guards. |
| **Leaflet & React-Leaflet** | `v1.9.4` | Interactive GIS mapping of Nashik & Trimbakeshwar ghats and emergency hubs. |
| **Recharts** | `v2.15.1` | Visual crowd flow analytics, SOS resolution trends, and departmental metrics. |
| **Socket.IO Client** | `v4.8.1` | Sub-second real-time WebSocket connection for live emergency broadcasts. |
| **Web Audio API** | Native HTML5 | Synthesized sacred temple bell chime (`🔔`) requiring 0 audio assets. |
| **Web Speech API** | Native HTML5 | Multilingual speech-to-text input and voice audio readout (Hindi / Marathi / English). |
| **html2canvas** | `v1.4.1` | High-resolution rasterization of digital pilgrim identity cards for offline saving. |

### 2.2 Backend Tier (API & Business Logic)
| Technology | Version | Purpose & Architectural Role |
| :--- | :--- | :--- |
| **Node.js** | `v20+ / v26` | High-throughput asynchronous event-driven JavaScript/TypeScript runtime. |
| **Express.js** | `v4.21.2` | RESTful API routing, controllers, middlewares, and error management. |
| **Prisma ORM** | `v6.4.1` | Modern type-safe data modeling, declarative migrations, and database client. |
| **SQLite (Dev) / PostgreSQL (Prod)** | SQLite 3 / PG 16 | Zero-friction local development with production enterprise Docker configuration. |
| **JSON Web Tokens (JWT)** | `v9.0.2` | Stateless authentication with short-lived Access Tokens & Refresh Token rotation. |
| **Bcrypt.js** | `v2.4.3` | One-way cryptographic salting and hashing of user passwords. |
| **SHA-256 OTP Pipeline** | Crypto Native | 6-digit verification codes hashed via SHA-256 before storage with 5-minute expiry. |
| **Swagger / OpenAPI** | `v6.2.8` | Self-documenting interactive API console available live at `/api/docs`. |
| **Helmet & Rate Limiter** | `v8.0` / `v7.5` | HTTP security headers, CORS guards, and IP sliding-window rate limiters. |

---

## 3. Core Functional Capabilities & Features

### 3.1 Digital Family Identity & QR Badges
- **Sequential Super ID:** Every registered household receives an ID (e.g., `KS-FAM-000101`).
- **Member Visitor IDs:** Each child, spouse, or elderly relative receives a unique ID (e.g., `KS-VIS-000101-02`).
- **Cryptographic QR Badge:** Scanning the badge opens the verified profile and provides an **"I Found This Person"** alert button that instantly alerts the Family Head.
- **Privacy First (DPDP Act 2023):** Raw phone numbers and personal home addresses are hidden from public scanners to prevent stalking or misuse.
- **Badge Download & Print:** Pilgrims can download their high-definition PNG badge or print it for physical lanyards/wristbands.

### 3.2 100% Free Instant Verification & Multi-Tier Login
- **Instant Free Screen OTP:** Generates a real cryptographic 6-digit OTP stored in the database with a **1-Click Auto Fill** golden banner—requiring **₹0 external gateway cost**.
- **Family Member Login:** Family members can independently log in from any smartphone using their **Visitor ID** (`KS-VIS-000101-02`) + Family Password.
- **Password Authentication:** Instant login using Mobile Number / Visitor ID + Password.

### 3.3 Instant Red Emergency SOS Network
- **Two-Step Anti-False-Alarm:** Quick confirmation prevents accidental panic triggers.
- **7 Critical Categories:** Medical Emergency, Missing Child, Crowd Surge, Police Help, Security Threat, Fire Hazard, Sanitation Crisis.
- **HTML5 Geolocation:** Captures exact GPS coordinates and sector landmark.
- **WebSocket Push Broadcast:** Instantly rings on the dashboards of on-duty field security officers, sector ambulances, and the pilgrim's family head.

### 3.4 AI-Assisted Missing Person & Central Lost & Found
- **Public Directory:** Searchable catalog of reported missing/found persons and lost sacred belongings.
- **Multi-Factor Similarity Engine:** Algorithmic correlation analyzing:
  - Age cluster proximity
  - Gender alignment
  - Clothing description token overlap
  - Geographic sector proximity (Ram Kund, Tapovan, Kushavarta)
- **Mandatory Human-in-the-Loop Review:** Matches must be confirmed by an authorized police officer before physical family reunification is approved.

### 3.5 Ghat Crowd Congestion Telemetry
- **Live Ghat Monitoring:** Telemetry for Ram Kund, Kushavarta Kund, Tapovan Sadhu Gram, and Godavari Sangam.
- **Real-Time Indicators:** Capacity percentages, expected wait times, Godavari water purity, depth markers, and AI Holy Snan window recommendations.
- **Shahi Snan Dynamic Countdown:** Live countdown clock to the auspicious royal bathing dates of Mahakumbh 2027.

### 3.6 Nashik–Trimbakeshwar Interactive GIS Map
- High-performance Leaflet map centered on Ram Kund (`19.9975, 73.7898`) and Kushavarta Kund (`19.9324, 73.5307`).
- Interactive filter toggles for:
  - Sacred Ghats & Bathing Zones
  - Police Assistance & Lost/Found Booths
  - 24/7 Field Hospitals & Emergency Ambulances
  - Free RO Drinking Water & Sanitation Points

### 3.7 Multilingual Kumbh AI Companion
- 24/7 intelligent guide supporting **English**, **हिंदी (Hindi)**, and **मराठी (Marathi)**.
- Integrated **Web Speech API** text-to-speech voice readout.
- Strictly grounded in the authentic Nashik–Trimbakeshwar knowledge base with zero invented data; directs emergencies to Helpline 112 / 108.

---

## 4. Role-Based Access Control (RBAC) System

| Role | Real-World Persona | Key Dashboard Capabilities |
| :--- | :--- | :--- |
| **SUPER_ADMIN** | District Magistrate / Kumbh Mela Commissioner | Master event overview, telemetry analytics, user management, system audit trail. |
| **DEPARTMENT_ADMIN** | Sector Head (Police, Medical, Emergency, Grievance) | Sector queue management, officer dispatch, complaint tracking, case closure. |
| **SECURITY_OFFICER** | Police Sub-Inspector / Rapid Response Lead | Field patrol console, real-time GPS SOS map, QR scanner, missing person verification. |
| **VOLUNTEER** | Civil Defence / Seva Dal Volunteer | Lost & found custody desk, pilgrim guidance, safe zone check-in assistance. |
| **FAMILY_HEAD** | Household Patriarch / Group Leader | Family Super ID management, member badge generation, safe check-in, SOS alert. |
| **VISITOR** | Individual Pilgrim / Relative | Personal digital ID badge, emergency SOS beacon, interactive map, ghat telemetry. |

---

## 5. Pre-Seeded Client Evaluation Credentials

The system includes pre-configured evaluation accounts seeded in the database:

| Role | Profile Name | Identifier (Phone / ID) | Password |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Central Command Administrator | `9876543210` | `Admin@12345` |
| **Dept Admin (Security)** | Inspector Rajesh Verma | `9876543211` | `Officer@12345` |
| **Security Officer** | SI Vikram Rathore | `9876543220` | `Officer@12345` |
| **Family Head** | Ramesh Sharma (Indore) | `9811223344` | `Visitor@12345` |
| **Family Member (By ID)** | Aarav Sharma (Child) | `KS-VIS-000101-02` | `Visitor@12345` |
| **Family Member (By Phone)**| Sunita Sharma (Spouse) | `9811223399` | `Visitor@12345` |

---

## 6. How to Run the Platform

### 1-Click Launch (Windows):
Inside `D:\PROJECTS\KumbhSetu`, double-click:
1. `run-backend.bat` &rarr; Starts API Server on `http://localhost:5000`
2. `run-frontend.bat` &rarr; Starts Web Application on `http://localhost:5173`

### Production Cloud Launch (Docker):
```bash
docker-compose up --build -d
```
Automatically orchestrates PostgreSQL 16, Redis Cache, Express API Server, and NGINX Reverse Proxy.

---

## 7. Deliverables & Documentation Files

1. **Official PDF Document:** `D:\PROJECTS\KumbhSetu\KumbhSetu_Project_Documentation.pdf` (Print-ready, client-facing PDF)
2. **Interactive HTML Document:** `D:\PROJECTS\KumbhSetu\docs\KumbhSetu_Executive_Documentation.html` (Interactive web presentation with PDF print button)
3. **Markdown Documentation:** `D:\PROJECTS\KumbhSetu\docs\KumbhSetu_Project_Documentation.md`
4. **Live API Documentation:** `http://localhost:5000/api/docs` (Swagger 3.0 Interactive Console)
