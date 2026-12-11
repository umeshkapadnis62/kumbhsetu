# KumbhSetu (कुंभसेतु)
### Smart Kumbh Mela Digital Identity, Family Safety & Assistance Platform
**Primary Gathering:** Nashik–Trimbakeshwar Kumbh Mela (Reusable for other large-scale public congregations)

---

## 1. Executive Vision & Platform Overview

**KumbhSetu** is a smart digital identity, family safety, and missing-person reunification platform engineered for the **Nashik–Trimbakeshwar Kumbh Mela**. During sacred gatherings where millions of pilgrims converge at Ram Kund (Panchavati), Kushavarta Kund (Trimbakeshwar), and Tapovan Sadhu Gram, telecommunications congestion and dense crowd movements can separate family members in seconds.

KumbhSetu solves this challenge through a centralized full-stack architecture connecting:
- **Pilgrim Families** (via centralized **Family Super IDs**, e.g., `KS-FAM-000101`)
- **Individual Visitors & Relatives** (via individual **Visitor IDs**, e.g., `KS-VIS-000101-01`)
- **Central Administrative Command** (Super Admin)
- **Sector Department Heads** (Registration, Police, Emergency, Medical, Grievance, Lost & Found)
- **Field Patrol Officers & Volunteer Leads** (mobile-first investigation and dispatch console)

> **Important Platform Notice:** KumbhSetu is an independently engineered digital welfare system. It is not an officially government-authorized entity and can be integrated with authorized government agencies upon formal approval. The digital identity badges issued by KumbhSetu are platform event registration identifiers, not government-issued identity documents (such as Aadhaar or Passport).

---

## 2. Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript & Vite
- **Styling & UI:** Tailwind CSS, Lucide React icons
- **State & Routing:** React Router v6, React Context API (`AuthContext`, `NotificationContext`)
- **Form Handling:** Controlled validation schemas with Zod
- **Analytics & Visualizations:** Recharts (Area charts, Bar charts, Pie distribution)
- **Interactive Geospatial:** Leaflet & React-Leaflet with OpenStreetMap
- **Real-Time WebSockets:** Socket.IO Client for instant SOS alerts & status broadcasts
- **Digital Badge Export:** `html2canvas` for high-resolution PNG downloads & browser print layout

### Backend
- **Runtime:** Node.js (v20+ / v26) with Express.js & TypeScript
- **Architecture:** RESTful layered architecture (Controllers, Services, Middlewares, Sockets, Validators)
- **ORM & Data Layer:** Prisma ORM 6
- **Database Engine:** PostgreSQL (Production target with Docker) / SQLite (`dev.db` for zero-friction local execution)
- **Authentication:** JWT Access & Refresh token rotation, bcrypt password hashing, and real SMS OTP pipeline
- **API Documentation:** Swagger / OpenAPI 3.0 at `/api/docs`
- **Security & Headers:** Helmet, CORS, Express Rate Limiting (`express-rate-limit`)

### Real SMS Gateway & Telephony Integration
- **SMS Gateway:** Native **MSG91** v5 OTP and Flow API integration (`https://api.msg91.com/api/v5/otp`)
- **Cryptographic Security:** 6-digit OTPs hashed via SHA-256 before database storage; 5-minute expiry with 60-second resend cooldown and attempt throttling.
- **Development Fallback Transparency:** When `MSG91_AUTH_KEY` is not configured, the system activates explicit Development Mode. The test OTP is logged to the server console and provided in dev response headers—**never falsely claiming that an SMS has been dispatched when it has not.**

---

## 3. Demonstration Credentials

The database has been pre-seeded with sample demonstration accounts for every user role:

| Role | Name / Department | Registered Mobile | Password | Primary Feature |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | Central Command Administrator | `919876543210` | `Admin@12345` | System Analytics, User Provisioning, Audit Trail |
| **Dept Admin (Security)** | Inspector Rajesh Verma | `919876543211` | `Officer@12345` | Missing Person Queues & AI Match Reviews |
| **Dept Admin (Emergency)** | Captain Sunita Rao | `919876543212` | `Officer@12345` | Real-time SOS Dispatch & Field Response |
| **Dept Admin (Registration)** | Anand Kulkarni | `919876543213` | `Officer@12345` | Family Verification & Join Approvals |
| **Dept Admin (Grievance)** | Meera Deshmukh | `919876543214` | `Officer@12345` | Civic Complaints & Sanitation Upkeep |
| **Security Officer** | Sub-Inspector Vikram Rathore | `919876543220` | `Officer@12345` | Mobile Field Patrol Console, GPS SOS Dispatch |
| **Volunteer Lead** | Priya Deshmukh | `919876543221` | `Officer@12345` | Lost & Found Booth, Pilgrim Assistance |
| **Family Head** | Ramesh Sharma (Indore) | `919811223344` | `Visitor@12345` | Family Super ID `KS-FAM-000101`, 4 Member Badges |
| **Family Head** | Eknath Patil (Pune) | `919822334455` | `Visitor@12345` | Family Super ID `KS-FAM-000102`, 3 Member Badges |

*Note: All accounts can also log in via OTP (in Development Mode, the generated OTP is logged directly to the server terminal).*

---

## 4. Key Architectural Modules

### 4.1. Family Super ID & Visitor Badges
- **Sequential Super ID:** e.g., `KS-FAM-000101`
- **Member Visitor IDs:** e.g., `KS-VIS-000101-01` (Head), `KS-VIS-000101-02` (Spouse), `KS-VIS-000101-03` (Child)
- **High-Entropy QR Code:** Encodes a secure random cryptographic token.
- **DPDP Act Privacy Guard:** Scanning the QR code displays verified identity status and assistance buttons without exposing phone numbers or private home addresses.

### 4.2. Instant Red Emergency SOS
- 2-Step confirmation to prevent accidental alarms.
- Select from 7 critical categories: Medical Emergency, Missing Child, Crowd Surge, Police Help, Security Threat, etc.
- Captures GPS coordinates via HTML5 Geolocation.
- Automatically broadcasts through **Socket.IO** rooms to Central Command, field patrol officers, and registered Family Heads.

### 4.3. AI-Assisted Missing Person Matching
- Automated similarity engine analyzing:
  - Age proximity (confidence score weighting)
  - Gender alignment
  - Description token overlap (clothing and physical attributes)
  - Geographic sector proximity (Ram Kund, Tapovan, Kushavarta)
- Matches are presented to authorized officers for mandatory human verification before initiating family reunion.

### 4.4. KumbhSetu Smart Assistant (Multilingual)
- Context-aware pilgrim companion available 24/7.
- Supports **English**, **हिंदी (Hindi)**, and **मराठी (Marathi)**.
- Operates on verified Nashik–Trimbakeshwar knowledge base with zero invented phone numbers or dates.
- Directs emergency inquiries to the in-app Red SOS button or National Helpline 112 / 108.

### 4.5. Nashik–Trimbakeshwar Interactive Map
- Real Leaflet & OpenStreetMap visualization centered on Ram Kund (`19.9975, 73.7898`) and Kushavarta Kund (`19.9324, 73.5307`).
- Category filters for Sacred Ghats, Police Assistance Booths, Field Hospitals, Lost & Found Custody, and Free RO Drinking Water Stations.

---

## 5. Quick Start (Local Setup)

### Prerequisites
- Node.js (v20 or higher)
- npm (v10 or higher)

### Step 1: Clone and Configure Environment
```bash
# Backend Environment
cd backend
cp .env.example .env

# Frontend Environment
cd ../frontend
cp .env.example .env
```

### Step 2: Database Initialization (Zero-Setup SQLite or PostgreSQL)
The project comes pre-configured with Prisma. To synchronize and seed:
```bash
cd backend
npm run prisma:push
npm run prisma:seed
```

### Step 3: Run the Backend API Server
```bash
cd backend
npm run dev
# Server starts at http://localhost:5000
# Swagger API docs available at http://localhost:5000/api/docs
```

### Step 4: Run the Frontend Application
```bash
cd frontend
npm run dev
# Application starts at http://localhost:5173
```

---

## 6. Production Deployment & PostgreSQL Configuration

### Using Docker Compose (Full Stack with PostgreSQL)
A production-grade `docker-compose.yml` is provided at the root of the repository:
```bash
# Start PostgreSQL, Backend, and Frontend containers
docker-compose up -d --build
```
This deploys:
1. `postgres:16-alpine` on port 5432 with persistent volume `pgdata`
2. `kumbhsetu_backend` on port 5000 with Prisma migrations and healthcheck
3. `kumbhsetu_frontend` on port 80/5173 with Nginx reverse proxy

### Switching Between SQLite and PostgreSQL
To switch the Prisma schema to PostgreSQL:
```bash
# Copy PostgreSQL schema
cp backend/prisma/schema.postgresql.prisma backend/prisma/schema.prisma
# Set DATABASE_URL in backend/.env to:
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/kumbhsetu?schema=public"
# Push schema and generate client
npx prisma db push
npx prisma generate
```

### External Service Credentials Checklist
To enable live external services in production, configure the following variables in `backend/.env`:
- `MSG91_AUTH_KEY`: MSG91 API authentication key
- `MSG91_TEMPLATE_ID`: DLT-approved OTP template identifier
- `MSG91_SENDER_ID`: 6-character DLT-registered sender ID (e.g., `KUMBHS`)
- `AI_API_KEY`: Google Gemini API key (optional; system includes verified knowledge fallback)
- `CLOUDINARY_CLOUD_NAME`: Cloudinary account name (for external photograph storage)

---

## 7. Verification & Automated Test Suite

A complete automated test suite is implemented in `backend/tests/api.test.ts`. To execute all unit and integration tests:
```bash
cd backend
npm test
```
**Test Results (16/16 Passed):**
- Health & Configuration check
- MSG91 SMS gateway status verification
- MSG91 Real OTP generation & SHA-256 verification
- Invalid / expired OTP rejection & attempt limits
- Password login with bcrypt verification & JWT issuance
- Sequential Family Super ID generation (`KS-FAM-XXXXXX`)
- Individual Visitor ID generation (`KS-VIS-XXXXXX-YY`)
- Family registration transaction & member batch creation
- Privacy protection on QR token verification (zero PII exposure)
- Emergency SOS logging with GPS coordinates & Case ID
- AI Missing-Person similarity scoring
- AI Grievance heuristic classifier
- Multilingual Assistant verified response verification
- Role-Based Access Control enforcement (non-admin rejection)

---

## 8. License & Acknowledgments

This software is developed for public welfare and pilgrim safety during the Nashik–Trimbakeshwar Kumbh Mela. Built with modern, scalable, and secure software engineering standards.
