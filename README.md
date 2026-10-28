# 🌾 Setu AI — Multilingual Agritech Scheme Assistant

[![Python 3.10+](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Streamlit](https://img.shields.io/badge/Streamlit-1.38+-FF4B4B?logo=streamlit&logoColor=white)](https://streamlit.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![LangChain](https://img.shields.io/badge/LangChain-RAG%20Pipeline-1C3C3C?logo=langchain&logoColor=white)](https://www.langchain.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-1.5%20Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-success)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Setu AI (સેતુ / सेतु)** bridges the critical information divide for India’s farmers by delivering a personalized, multilingual AI assistant that discovers, explains, and checks eligibility for Central and State (Gujarat) agricultural schemes in **English**, **ગુજરાતી (Gujarati)**, and **हिंदी (Hindi)**.

---

## 📽️ Interactive Demo Preview

![Setu AI Demo Video](docs/screenshots/setu_demo_video.webp)

*A recorded interactive walkthrough demonstrating farmer profile evaluation, real-time eligibility matching, and grounded multilingual Q&A with scheme citations.*

---

## 📌 The Problem

Over **140 million agricultural households** in India depend on government welfare and farming subsidies (PM-KISAN, Kisan Credit Card, Suryashakti Kisan Yojana, PMFBY, etc.). Despite over ₹2,00,000 Crore in annual allocations, small and marginal farmers face severe hurdles:

1. **Information Fragmentation:** Schemes are scattered across Central ministries and state agriculture departments with disparate application portals (i-Khedut, PM-KISAN, Agrisnet).
2. **Complex Bureaucratic Jargon:** Official guidelines use dense legal and administrative vocabulary that is difficult for rural farmers to parse.
3. **Language Barriers:** Official notices are predominantly in English or formal Hindi, leaving regional language speakers (e.g., Gujarati) dependent on middlemen.
4. **Disqualification Anxiety:** Farmers routinely spend time and money visiting cyber cafes and Taluka offices only to find they are disqualified due to land ceiling, age limits, or social category restrictions.

### 💡 The Solution: Setu AI
Setu AI combines **Retrieval-Augmented Generation (RAG)** with a **Deterministic Rule Engine** and a **Mobile-Optimized Interface**:
- 🚜 **Tailored Eligibility Evaluation:** Farmers enter their landholding, income, state, category, age, and occupation to receive an instant, transparent breakdown of eligible schemes with percentage match scores and qualification reasons.
- 💬 **Grounded Multilingual Chat:** RAG assistant answers questions strictly using verified scheme documents, citing official source departments and direct application portal links.
- 🛡️ **Dual-Engine Resiliency:** Operates on cloud PostgreSQL (Supabase/Neon) with automatic fallback to local SQLite, and Google Gemini with an offline multilingual semantic matcher.

---

## 🏛️ System Architecture

```
                       ┌──────────────────────────────────────────────┐
                       │           Farmer / End User                  │
                       │     (English / ગુજરાતી / हिंदी)               │
                       └───────────────────────┬──────────────────────┘
                                               │
                                               ▼
                       ┌──────────────────────────────────────────────┐
                       │          Streamlit Web Interface             │
                       │       (Streamlit Community Cloud / UI)       │
                       └───────────────────────┬──────────────────────┘
                                               │ HTTP / REST
                                               ▼
                       ┌──────────────────────────────────────────────┐
                       │           FastAPI REST Backend               │
                       │             (Render / Railway)               │
                       └───┬───────────────┬──────────────────────┬───┘
                           │               │                      │
            ┌──────────────┴────┐   ┌──────┴──────────────┐   ┌───┴────────────────┐
            │  Routers & Logic  │   │  RAG Engine         │   │  Eligibility Rule  │
            │  /schemes, /health│   │  /ask               │   │  Engine            │
            │  /profile         │   │                     │   │  /eligibility-check│
            └──────────────┬────┘   └──────┬──────────────┘   └───┬────────────────┘
                           │               │                      │
                           │        ┌──────┴──────┐               │
                           │        │ FAISS Index │               │
                           │        │ (25 Chunks) │               │
                           │        └──────┬──────┘               │
                           │               │                      │
                           ▼               ▼                      ▼
    ┌───────────────────────────────┐  ┌───────────────────────────────────┐
    │   PostgreSQL Database         │  │   Google Generative AI            │
    │   (Supabase / Neon / Local)   │  │   • text-embedding-004            │
    │   • schemes, rules, profiles  │  │   • gemini-1.5-flash              │
    └───────────────────────────────┘  └───────────────────────────────────┘
```

### Mermaid Architecture Workflow

```mermaid
flowchart TD
    subgraph UI ["User Layer (Frontend)"]
        A["🌾 Streamlit Web UI (Mobile Responsive)"]
        L["🌐 Language Selector (EN / GU / HI)"]
        P["📋 Farmer Profile Input Form"]
        C["💬 Conversational Assistant"]
    end

    subgraph API ["Application Layer (FastAPI)"]
        GW["FastAPI Gateway (CORS / Lifespan / Health)"]
        R_SCHEMES["/schemes/list & /{id}"]
        R_ELIG["/eligibility-check"]
        R_ASK["/ask (Multilingual RAG)"]
        R_PROF["/profile (CRUD & Saved Matches)"]
    end

    subgraph AI ["Intelligence & Retrieval Layer"]
        FAISS[("FAISS Vector Index")]
        GEMINI["Google Gemini 1.5 Flash & text-embedding-004"]
        OFFLINE["Offline Multilingual Fallback Engine"]
    end

    subgraph DATA ["Storage & Persistence Layer"]
        PG[("PostgreSQL\n(Supabase / Neon / Render)")]
        SQLITE[("Resilient SQLite Fallback\n(local_database.db)")]
    end

    A --> GW
    GW --> R_SCHEMES & R_ELIG & R_ASK & R_PROF
    R_SCHEMES --> PG
    R_PROF --> PG
    PG -.->|Failover| SQLITE
    R_ELIG --> PG
    R_ASK --> FAISS
    FAISS --> GEMINI
    GEMINI -.->|No API Key| OFFLINE
```

---

## 🛠️ Tech Stack

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend Framework** | **FastAPI 0.115+** | High-performance asynchronous REST API with automatic OpenAPI Swagger docs |
| **Frontend Framework** | **Streamlit 1.38+** | Mobile-friendly, rural-accessible interactive web application |
| **Database** | **PostgreSQL (15+) / SQLAlchemy 2.0** | Relational scheme storage, rule definitions, and user profile persistence |
| **Vector Index** | **FAISS (CPU)** | Fast local similarity search across tokenized scheme documents |
| **LLM & Embeddings** | **Google Gemini (`gemini-1.5-flash`)** | Multilingual answer generation & `text-embedding-004` semantic embeddings |
| **Cloud Hosting (DB)** | **Supabase / Neon** | Free-tier managed serverless PostgreSQL with SSL connection pooling |
| **Cloud Hosting (API)** | **Render / Railway** | Zero-downtime containerized FastAPI service with continuous deployment |
| **Cloud Hosting (UI)** | **Streamlit Community Cloud** | 1-click Git-backed serverless UI deployment |
| **Testing** | **Pytest 8.0+** | 31 comprehensive unit, integration, and live deployment verification tests |

---

## 📸 Screenshots

| Feature | Screenshot |
| :--- | :--- |
| **Home & Overview** | ![Setu AI Home](docs/screenshots/setu_ai_home.png) |
| **Farmer Profile Form** | ![Farmer Profile Form](docs/screenshots/farmer_profile_form.png) |
| **Grounded Multilingual Chat** | ![Chat Response with Sources](docs/screenshots/chat_response_sources.png) |

---

## 🚀 How to Run Locally

### 1. Prerequisites
- Python **3.10**, **3.11**, or **3.12**
- Git
- (Optional) Free Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- (Optional) Local PostgreSQL instance or free cloud database (Neon/Supabase)

### 2. Clone and Setup Environment
```bash
# Clone the repository
git clone https://github.com/your-username/setu-ai.git
cd setu-ai

# Create and activate a virtual environment
python -m venv venv

# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS / Linux:
source venv/bin/activate

# Install all production dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create a `.env` file in the project root:
```ini
# Google Gemini API Key (optional - Setu AI works offline if blank!)
GOOGLE_API_KEY=your_gemini_api_key_here

# PostgreSQL Database (optional - automatically uses local SQLite if not provided!)
DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/postgres

# Streamlit Backend Connection
SETU_BACKEND_URL=http://localhost:8000
```

### 4. Initialize Data & Database
```bash
# 1. Chunk scheme knowledge base (~500 tokens with overlap)
python scripts/chunk_schemes.py

# 2. Build local FAISS vector store
python scripts/build_vector_store.py

# 3. Seed schemes and eligibility rules into the database
python scripts/setup_and_load_db.py
```

### 5. Start Backend and Frontend
In **Terminal 1** (Start FastAPI):
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive API docs available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

In **Terminal 2** (Start Streamlit UI):
```bash
streamlit run frontend/app.py
```
Open your browser at `http://localhost:8501`.

---

## 🧪 Testing & Verification

Setu AI includes a comprehensive test suite with 100% pass rate.

### 1. Run Backend Unit & Integration Tests:
```bash
pytest backend/tests -v
```
*Executes 31 automated tests verifying RAG multilingual queries, rule engine boundary conditions, persona scenarios, profile persistence, and translations.*

### 2. Run Live Deployment End-to-End Test Suite:
```bash
python scripts/test_live_deployment.py --backend-url http://localhost:8000 --frontend-url http://localhost:8501
```
*Tests live HTTP endpoints (/health, /schemes/list, /schemes/{id}, /ask in English/Gujarati/Hindi, /eligibility-check, /profile, and frontend accessibility) and outputs diagnostic timing.*

---

## ☁️ Step-by-Step Cloud Deployment Guide

Setu AI is designed for free-tier cloud deployment using **Render/Railway** (Backend), **Supabase/Neon** (Database), and **Streamlit Community Cloud** (Frontend).

### Phase 1: Deploy Hosted PostgreSQL (Neon or Supabase)

1. **Option A: Neon (Recommended — Serverless Postgres)**
   - Go to [neon.tech](https://neon.tech) and create a free account.
   - Click **Create Project** (Name: `setu-ai-db`, Region: Singapore `ap-southeast-1` or closest).
   - In the project dashboard, copy the connection string:
     ```
     postgresql://alex:password@ep-cool-dawn-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
     ```
2. **Option B: Supabase**
   - Go to [supabase.com](https://supabase.com) and create a free project.
   - Go to **Project Settings** -> **Database** -> **Connection string** (URI).
3. **Seed Database Schema & Schemes in 1 Command:**
   ```bash
   # Set your cloud database URL in terminal and run the seeder:
   DATABASE_URL="postgresql://user:pass@ep-xyz.neon.tech/neondb?sslmode=require" python scripts/setup_and_load_db.py
   ```
   *The script automatically connects, creates all required tables (`schemes`, `eligibility_rules`, `users`, `user_profiles`), and loads 25 verified central and Gujarat schemes.*

---

### Phase 2: Deploy FastAPI Backend (Render)

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "Deploy Setu AI"
   git push origin main
   ```
2. **Deploy on Render ([render.com](https://render.com)):**
   - Click **New** -> **Web Service**.
   - Connect your GitHub repository.
   - Configure the service:
     - **Name:** `setu-ai-backend`
     - **Region:** Singapore / Oregon / Frankfurt
     - **Runtime:** `Python 3`
     - **Build Command:** `pip install --upgrade pip && pip install -r requirements.txt && python scripts/setup_and_load_db.py`
     - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
     - **Plan:** Free
   - Add Environment Variables:
     - `DATABASE_URL` = Your Neon/Supabase connection string
     - `GOOGLE_API_KEY` = Your Gemini API key
     - `PYTHON_VERSION` = `3.11.9`
3. Click **Deploy Web Service**.
4. Once deployed, test your live health endpoint:
   ```bash
   curl https://setu-ai-backend.onrender.com/health
   ```

*(Alternatively, use `render.yaml` with Render Blueprints for 1-click infrastructure deployment).*

---

### Phase 3: Deploy Streamlit Frontend (Streamlit Community Cloud)

1. Go to [share.streamlit.io](https://share.streamlit.io) and sign in with GitHub.
2. Click **New app**.
3. Select your repository, Branch: `main`, Main file path: `frontend/app.py`.
4. Click **Advanced settings** -> **Secrets**:
   ```toml
   SETU_BACKEND_URL = "https://setu-ai-backend.onrender.com"
   ```
5. Click **Deploy!**
   Your live application will be available at `https://<your-app-name>.streamlit.app`.

---

### Phase 4: Full Live Deployment Test

Run the automated live verification script against your deployed URLs:
```bash
python scripts/test_live_deployment.py \
  --backend-url https://setu-ai-backend.onrender.com \
  --frontend-url https://setu-ai.streamlit.app
```
All 10 checks will validate connectivity, vector retrieval, translation, rule matching, and database health with zero local dependencies.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root API metadata and route directory |
| `GET` | `/health` | Live system health (PostgreSQL, FAISS index, Gemini status) |
| `GET` | `/schemes/list` | List schemes with pagination, search, state, and department filters |
| `GET` | `/schemes/{id}` | Detailed scheme metadata, benefits, and eligibility rules |
| `POST` | `/ask` | Grounded multilingual RAG Q&A (English, Gujarati, Hindi) |
| `POST` | `/eligibility-check` | Real-time rule-based qualification matching with match scores |
| `POST` | `/profile` | Create or update farmer profile in PostgreSQL |
| `GET` | `/profile/{phone_number}` | Retrieve saved farmer profile by phone number |
| `GET` | `/profile/{phone_number}/eligible-schemes` | Fetch pre-evaluated eligible schemes for saved profile |

---

## 👥 Evaluated Farmer Personas

Setu AI was validated against 8 realistic rural farmer personas:

1. **Ramesh Patel (Smallholder - Mehsana, Gujarat):** 1.2 Ha, OBC, ₹90,000 income -> Qualified for PM-KISAN, Suryashakti Kisan, KCC, Soil Health Card.
2. **Kavita Ben (Marginal Tribal Woman Farmer - Dahod, Gujarat):** 0.8 Ha, ST, ₹45,000 income -> Qualified for PM-KISAN, NFSM, Gujarat tribal seed assistance.
3. **Devji Bhai (Cattle Rearer & Dairy - Anand, Gujarat):** 0 Ha (Landless), Cattle Rearer -> Successfully matched with Animal Husbandry credit, KCC Animal Husbandry, DEDS.
4. **Mohan Lal (Mixed Farmer & Cattle Rearer - Rajkot, Gujarat):** 2.5 Ha, General, Farmer + Cattle Rearer -> Matched crop loan subsidies and cattle feed assistance.
5. **Shanti Devi (Elderly Pensioner Farmer - Junagadh, Gujarat):** 62 yrs, Marginal farmer -> Successfully matched PM-KMY (Kisan Maandhan) and social safety net.
6. **Suresh Kumar (Out-of-State Applicant - Rajasthan):** Filtered out Gujarat-specific state subsidies; preserved all Central Government schemes.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
