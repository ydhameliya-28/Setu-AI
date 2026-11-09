# Setu AI - FastAPI Backend Service 🌾🚀

High-performance, multilingual REST API backend for **Setu AI** (સેતુ / सेतु) — an AI-powered agricultural discovery, eligibility evaluation, and conversational assistant for Indian farmers.

---

## 🌟 Architecture & Key Features

- **Multilingual RAG Engine (`/ask`)**: Grounded question answering across English, Gujarati (ગુજરાતી), and Hindi (हिंदी) powered by Gemini and FAISS semantic search.
- **Rule-Based Eligibility Evaluation (`/eligibility-check`)**: Deterministic evaluation of farmers, cattle rearers, and landless applicants across 900+ central and state schemes.
- **Document OCR Extractor (`/ocr/scan-document`)**: Instant extraction of farmer profiles from Gujarat 7/12 & 8-A land records, Aadhaar cards, and Kisan Credit Cards.
- **APMC Mandi Bhav & Weather Advisory (`/mandi/prices`, `/weather/advisory`)**: Real-time commodity market prices across all 33 Gujarat APMC yards and nationwide, linked with proactive PMFBY weather advisories.
- **Center & Dealer Locator (`/locator/centers`)**: Locates nearest Krishi Vigyan Kendras (KVK), CSC Jan Seva Kendras, and authorized equipment dealers by district or 6-digit pincode.
- **Security & DoS Protection**: OWASP security headers, sliding-window IP rate limiting, prompt injection defense guardrails, and cryptographic PBKDF2 authentication with JWT tokens.

---

## 📁 Directory Structure

```text
backend/
├── config.py              # Pydantic environment configuration
├── database.py            # PostgreSQL + SQLite fallback database engine
├── main.py                # FastAPI app initialization, lifespan & routing
├── security.py            # OWASP headers, IP rate limiter & injection defense
├── auth.py                # JWT tokens & PBKDF2 password hashing
├── chunking.py            # Scheme text chunking & preprocessing
├── embeddings.py          # Gemini & local multilingual embedding generator
├── retriever.py           # Top-k FAISS vector similarity search
├── rag_chain.py           # Gemini RAG prompting & offline synthesis
├── vector_store.py        # FAISS index persistence & incremental loader
├── models/
│   ├── schemas.py         # Pydantic request/response validation schemas
│   └── db_models.py       # SQLAlchemy ORM models (User, Profile, Scheme)
├── routers/               # Modular API endpoint routers
│   ├── auth.py            # /auth/register, /auth/login, /auth/otp
│   ├── schemes.py         # /schemes, /schemes/eligibility, /schemes/deadlines
│   ├── rag.py             # /ask RAG endpoint
│   ├── profile.py         # /profile CRUD
│   ├── ocr.py             # /ocr/scan-document
│   ├── mandi_weather.py   # /mandi/prices, /weather/advisory
│   ├── locator.py         # /locator/centers
│   └── whatsapp.py        # /whatsapp webhook for conversational bot
├── tests/                 # Isolated pytest test suite (61 unit & integration tests)
├── Dockerfile             # Standalone production container definition
├── requirements.txt       # Backend dependencies only
└── .env.example           # Environment variable template
```

---

## 🚀 Quickstart & Local Setup

### 1. Prerequisites
- Python 3.10+ (tested on Python 3.11, 3.12, 3.14)
- Virtual environment (`venv`)

### 2. Installation
```bash
# Clone or navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Google Gemini API key if conversational RAG is desired (an offline multilingual generator is automatically used if no key is provided):
```env
GEMINI_API_KEY=AIzaSy...
DATABASE_URL=sqlite:///./local_database.db
```

### 4. Run Development Server
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive API documentation will be available at:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

---

## 🧪 Running Automated Tests

The backend test suite is completely independent of the frontend:
```bash
pytest backend/tests -v
```

---

## 🐳 Docker Deployment

### Build and Run with Docker
```bash
docker build -t setu-ai-backend -f backend/Dockerfile .
docker run -p 8000:8000 --env-file backend/.env setu-ai-backend
```

