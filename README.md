# 🌾 Setu AI — Multilingual Agritech Scheme Intelligence & RAG Platform

[![Live App](https://img.shields.io/badge/Live%20Demo-setu--ai--gold.vercel.app-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://setu-ai-gold.vercel.app)
[![Next.js 14](https://img.shields.io/badge/Next.js-14%20(App%20Router)-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.11+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-336791?logo=postgresql&logoColor=white)](https://neon.tech/)
[![FAISS](https://img.shields.io/badge/RAG-Hybrid%20FAISS%20+%20Gemini-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Tests](https://img.shields.io/badge/Pytest-64%20Passed-16a34a)](backend/tests)

> **Live Application:** **[https://setu-ai-gold.vercel.app](https://setu-ai-gold.vercel.app)**
>
> **Setu AI (સેતુ / सेतु)** is a production full-stack agritech platform helping Indian farmers discover eligible subsidies across **990+ Schemes (48+ Central Ministry Schemes & 940+ State-specific Schemes including i-Khedut, MahaDBT, RajKisan)**, evaluate eligibility deterministically, scan **7/12 land records & Aadhaar cards via AI OCR**, check live **APMC Mandi prices**, and ask questions in **11 Indian languages** — completely free (`₹0`).

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U["Farmer / Global Visitor\n(Web & Android PWA)"] --> MW["Next.js 14 Edge Middleware\n(CSRF, Rate Limit, OWASP Headers)"]
    MW --> UI["Next.js App Router\n(/, /schemes/*, /mandi/*, /eligibility-calculator, Auth Routes)"]
    UI -->|Auth & Analytics| PG["Neon Serverless PostgreSQL\n(HMAC CAPTCHA, OTP, Nonces, Lockouts)"]
    UI -->|"/api/v1 & FastAPI Rewrites"| API["FastAPI Serverless Backend\n(api/index.py -> backend/main.py)"]
    API --> RAG["Hybrid RAG Pipeline\n(FAISS 1,541 Chunks + Lexical Rerank + Gemini)"]
    API --> ELIG["Deterministic Eligibility Engine\n(990+ Scheme Rules & Criteria)"]
    API --> OCR["Document OCR Service\n(7/12 Land Record & Aadhaar Auto-Fill)"]
    API --> DATA["APMC Mandi, Weather & CSC Locator"]
    API --> PG
```

---

## 🌟 Engineering Highlights & Capabilities

1. **990+ Scheme Eligibility Engine (`POST /eligibility-check`):**
   - Evaluates landholding (converting Acres/Bighas to Hectares), income, state, category (`General`, `OBC`, `SC`, `ST`), occupation, age, and gender across **48+ Central Ministry Schemes & 940+ State-specific Schemes (including i-Khedut, MahaDBT, RajKisan)** stored in PostgreSQL (with SQLite fallback).
2. **Hybrid Multilingual RAG AI Assistant (`POST /ask`):**
   - Combines FAISS vector similarity search (`1,541` indexed chunks across 1536-dim Indic-aware hashing embeddings) with lexical title/content re-ranking and **Google Gemini (`gemini-2.0-flash`)**, plus a deterministic multilingual offline synthesizer across **11 languages** (`English`, `Gujarati`, `Hindi`, `Marathi`, `Bengali`, `Punjabi`, `Telugu`, `Tamil`, `Kannada`, `Malayalam`, `Odia`).
3. **7/12 Land Record & Aadhaar AI OCR Auto-Fill (`POST /ocr/scan-document`):**
   - Upload a photo directly inside the farmer profile form to extract farmer name, land size in hectares, district, category, age, and gender via Gemini Vision (with heuristic fallback).
4. **Live APMC Mandi Rates, Weather Advisory & CSC Locator:**
   - District-level crop rates across Gujarat & major Indian states, PMFBY weather advisories, and nearest KVK / CSC / equipment dealers by district or 6-digit PIN code.
5. **Production Security Architecture:**
   - **Next.js Edge Middleware:** Exploit probe blocking, same-origin CSRF enforcement, IP sliding-window rate limits, and payload/Content-Type validation (`multipart/form-data` scoped to `/api/v1/ocr/`).
   - **Stateless + DB-Backed Auth (`Neon PostgreSQL`):** HMAC-SHA256 signed CAPTCHA, 4-digit OTP tokens, single-use replay-nonce tracking (`used_nonces`), brute-force lockout protection (`auth_lockouts`), and audit logs (`security_audit_logs`).
6. **SEO, AI Discovery & Android PWA:**
   - **1,050+ statically generated `/schemes/[slug]`, `/mandi/[slug]`, and tool pages**, dynamic `sitemap.xml`, `robots.txt`, `opengraph-image`, Google & Bing verification, `WebApplication` + `GovernmentService` + `FAQPage` JSON-LD, `/llms.txt`, and installable PWA (`manifest.webmanifest` + `/icon`).

---

## 📁 Project Structure

```text
Setu AI/
├── api/index.py                  # Vercel Python serverless entrypoint
├── vercel.json                   # Unified Next.js + FastAPI routing
├── backend/
│   ├── main.py                   # FastAPI app, routers (/ & /api/v1), lifespan
│   ├── config.py / database.py   # Neon PostgreSQL + SQLite fallback configuration
│   ├── auth.py / security.py     # JWT, PBKDF2, CAPTCHA, rate limiter & upload checks
│   ├── embeddings.py             # Multilingual 1536-dim embeddings
│   ├── retriever.py              # Hybrid FAISS + lexical re-ranking retriever
│   ├── rag_chain.py              # Gemini 2.0 Flash RAG + offline Indic synthesizer
│   ├── vector_store.py           # FAISS index loader & builder
│   ├── models/                   # SQLAlchemy ORM & Pydantic schemas
│   ├── routers/                  # schemes, rag, eligibility, profile, ocr, locator, mandi_weather, auth, whatsapp
│   ├── services/                 # Business logic & 929-scheme DB auto-seeder
│   ├── data/structured/          # 929 verified government scheme JSON definitions
│   └── tests/                    # 64 automated pytest integration & security tests
└── frontend/
    ├── public/                   # llms.txt, search console verification, favicon
    └── src/
        ├── middleware.ts         # Edge security & rate-limit shield
        ├── app/                  # App Router pages (/, /scheme/[id], /auth/*, sitemap, manifest, opengraph-image)
        ├── components/           # LandingPage, ProfileForm (+OCR), ResultsView, ChatView, MandiView, LocatorView, SchemeExplorer
        └── lib/                  # api.ts, db.ts, serverSecurity.ts, schemeCatalog.ts, schemeLinks.ts, translations.ts
```

---

## 🚀 Quickstart & Local Setup

### 1-Click Windows Launchers
```powershell
.\run_project.bat
```
- **Frontend UI:** `http://localhost:3000`
- **Backend API & Docs:** `http://localhost:8000/docs`

### Manual Setup (Backend & Frontend)
```powershell
# Backend (from project root D:\Setu AI)
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

---

## 🧪 Verification & Tests

```powershell
# Backend test suite (64 tests)
python -m pytest backend/tests -v

# Frontend TypeScript & production build
cd frontend
npx tsc --noEmit
npm run build
```

---

## 📜 License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.
