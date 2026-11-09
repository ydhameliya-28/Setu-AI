# 🌾 Setu AI — Multilingual Agritech Scheme Assistant

[![Next.js 14](https://img.shields.io/badge/Next.js-14%20(App%20Router)-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 18](https://img.shields.io/badge/React-18-blue?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12%20%7C%203.14-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![LangChain](https://img.shields.io/badge/LangChain-RAG%20Pipeline-1C3C3C?logo=langchain&logoColor=white)](https://www.langchain.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-1.5%20Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Docker](https://img.shields.io/badge/Docker-Multi--Container-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Setu AI (સેતુ / सेतु)** bridges the critical information divide for India’s farmers by delivering a modern, accessible, multilingual Web application that discovers, explains, and checks eligibility for Central and State (Gujarat) agricultural schemes in **English**, **ગુજરાતી (Gujarati)**, and **हिंदी (Hindi)**.

---

## 🏗️ Clean Two-Folder Architecture

The project is structured into two clean, self-contained, independent folders:

```text
Setu AI/
├── backend/                  # 🐍 FastAPI REST Backend Service (Port 8000)
│   ├── config.py             # Pydantic configuration & CORS settings
│   ├── database.py           # PostgreSQL engine with SQLite fallback
│   ├── main.py               # FastAPI gateway, routes & lifespan events
│   ├── auth.py               # Cryptographic PBKDF2 hashing & JWT tokens
│   ├── security.py           # OWASP headers, IP rate limiter & input sanitization
│   ├── chunking.py           # Scheme text chunking & preprocessing
│   ├── embeddings.py         # Gemini text-embedding-004 & local fallback
│   ├── retriever.py          # Top-k FAISS vector similarity search
│   ├── rag_chain.py          # Gemini RAG chain & offline prompt synthesis
│   ├── vector_store.py       # FAISS index persistence & incremental loader
│   ├── local_database.db     # Pre-seeded SQLite database
│   ├── data/                 # Raw texts, structured JSONs & FAISS indices
│   ├── docs/                 # Documentation, screenshots & roadmaps
│   ├── models/               # Pydantic schemas & SQLAlchemy ORM models
│   ├── routers/              # Modular API endpoints (schemes, ask, mandi, locator, etc.)
│   ├── scripts/              # Ingestion, extraction & maintenance scripts
│   ├── services/             # Mandi prices, weather advisory, locator services
│   ├── streamlit_ui/         # Legacy Streamlit prototype
│   ├── tests/                # Pytest test suite (61 tests)
│   ├── .env.example          # Backend environment variable template
│   ├── .gitignore            # Backend-specific ignore rules
│   ├── Dockerfile            # Standalone backend container
│   ├── pytest.ini            # Pytest test discovery configuration
│   ├── README.md             # Backend architecture & API reference
│   └── requirements.txt      # Python dependencies
│
├── frontend/                 # ⚡ Next.js 14 App Router (Port 3000)
│   ├── public/               # Static assets & icons
│   ├── src/
│   │   ├── app/              # App Router (page.tsx, layout.tsx, globals.css)
│   │   ├── components/       # Modular UI components
│   │   │   ├── Navbar.tsx        # Top navigation, status pill & language selector
│   │   │   ├── ProfileForm.tsx   # Farmer profile questionnaire & unit converters
│   │   │   ├── ResultsView.tsx   # Eligible scheme cards, reasons & printable PDF kit
│   │   │   ├── ChatView.tsx      # RAG assistant with STT dictation & TTS audio
│   │   │   ├── MandiView.tsx     # APMC Mandi Bhav rates & PMFBY weather alerts
│   │   │   ├── LocatorView.tsx   # KVK, CSC Jan Seva & equipment dealer finder
│   │   │   └── SchemeExplorer.tsx# Searchable catalog of 25+ government schemes
│   │   └── lib/
│   │       ├── api.ts            # Resilient API client with timeout & offline fallback
│   │       ├── fallbackData.ts   # Bundled offline dataset for zero-downtime UX
│   │       ├── translations.ts   # Multilingual UI dictionary (EN, GU, HI)
│   │       └── types.ts          # TypeScript domain models & interfaces
│   ├── .env.example          # Frontend environment variable template
│   ├── .gitignore            # Node.js & Next.js build exclusion rules
│   ├── Dockerfile            # Multi-stage standalone production container
│   ├── next.config.js        # Next.js configuration (standalone output)
│   ├── package.json          # Node dependencies and scripts
│   ├── postcss.config.js     # PostCSS styling pipeline
│   ├── README.md             # Frontend guide & component overview
│   ├── tailwind.config.js    # Tailwind CSS design system tokens
│   └── tsconfig.json         # Strict TypeScript configuration
│
├── .dockerignore             # Global Docker build exclusions
├── .gitignore                # Global Git ignore rules
├── docker-compose.yml        # Multi-container orchestration (FastAPI + Next.js)
├── README.md                 # Full project documentation & guide
├── render.yaml               # Cloud deployment blueprint
├── run_backend.bat           # 1-Click Windows launcher for FastAPI Backend (:8000)
├── run_frontend.bat          # 1-Click Windows launcher for Next.js Frontend (:3000)
└── run_project.bat           # 1-Click Windows launcher for Full Stack Stack
```

---

## 🌟 Key Features

### 1. 🚜 Farmer Profile & Instant Eligibility Evaluator
- **Flexible Landholdings**: Input land in **Acres, Hectares, Bigha, or Guntha** with automatic conversion to standard hectares.
- **One-Click Demo Personas**: Quickly simulate profiles (Marginal Farmer, Cattle Rearer, Women Agri-Entrepreneur).
- **Rule-Based Engine**: Transparent, deterministic matching against 25+ agricultural schemes with qualification reasons, required documents checklist, and direct official application links.

### 2. 📄 1-Click Printable Application Kits
- Farmers can generate and print an official application kit for eligible schemes directly from the browser.
- Clean A4 print styling ready for physical submission at Taluka Panchayat, Jan Seva Kendras, or Bank branches.

### 3. 💬 Multilingual AI Voice & Chat Assistant (RAG)
- **Grounded Scheme Q&A**: Answers questions strictly using verified scheme guidelines, citing official government sources and circular numbers.
- **Voice Dictation (Speech-to-Text)**: Speak queries aloud in Gujarati, Hindi, or English using browser speech recognition.
- **Voice Narration (Text-to-Speech)**: Audio readback for farmers with limited literacy.

### 4. 📈 APMC Mandi Bhav & Weather Advisory
- Real-time commodity market prices across Gujarat and national APMC yards.
- Daily price trend indicators (Rising, Stable, Falling).
- PMFBY weather risk advisories tailored for crop protection.

### 5. 📍 Resource Center & Dealer Locator
- Instant lookup for nearest **Krishi Vigyan Kendras (KVK)**, **CSC Jan Seva Kendras**, and authorized farm equipment / solar pump dealers.
- Direct phone call links and directions.

### 6. 🌐 Indic Multilingualism & Offline Resilience
- Native UI localization in **English**, **ગુજરાતી (Gujarati)**, and **हिंदी (Hindi)**.
- **Graceful Offline Fallback**: Bundled fallback data allows the frontend to run smoothly even when the backend API is starting up or disconnected.

---

## 🚀 Quickstart & Local Setup

### Option 1: 1-Click Windows Launchers (Recommended)

Simply double-click:
```text
run_project.bat
```
This automatically launches both services in separate terminal windows:
- **Next.js Web UI**: [http://localhost:3000](http://localhost:3000)
- **FastAPI API & Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

To run services independently:
- Backend: `run_backend.bat`
- Frontend: `run_frontend.bat`

---

### Option 2: Docker Compose (All Platforms)

Ensure Docker Desktop is running, then execute:
```bash
docker-compose up --build
```
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:8000](http://localhost:8000)
- Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Option 3: Manual Terminal Setup

#### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## 🧪 Testing & Verification

### Backend Automated Test Suite
The backend contains 61 comprehensive tests covering authentication, eligibility logic, RAG retrieval, security headers, rate limiting, and OCR endpoints:
```bash
# From project root:
pytest backend/tests -v

# Or from backend directory:
cd backend
pytest -v
```
**Status: 61 passed in ~6 seconds.**

### Frontend Production Build
To verify the Next.js production build:
```bash
cd frontend
npm run build
```
**Status: Compiled successfully with zero errors.**

---

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
