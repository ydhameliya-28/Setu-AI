# Setu AI - Agritech Scheme Assistant

## Project Vision
Setu AI aims to bridge the information gap for farmers in India by providing a conversational AI assistant that helps them discover and apply for relevant government agricultural schemes. By leveraging modern LLMs (Retrieval-Augmented Generation), Setu AI ingests official scheme documents and offers personalized, region-specific (e.g., Gujarat) guidance on eligibility, benefits, and application processes in accessible formats.

## Folder Structure
- `/data/raw` - Contains raw collected scheme documents and descriptions
- `/data/cleaned` - Cleaned and structured JSON scheme files
- `/backend` - FastAPI backend and RAG pipeline
- `/frontend` - Streamlit user interface
- `/scripts` - Utilities for data extraction, cleaning, and database population

## Core Technologies
- Python 3
- FastAPI
- Langchain
- FAISS (for local vector search)
- Google Generative AI (Gemini text-embedding-004 & gemini-1.5-flash)
- Streamlit
- PostgreSQL (via psycopg2) & SQLite

## Milestone 3: Vector Store & Retrieval (RAG)
Setu AI incorporates a token-aware chunking pipeline, FAISS vector indexing, and a multilingual RAG answer generation chain supporting English, Gujarati (ગુજરાતી), and Hindi (हिंदी).

### Running Vector Store & RAG Utilities:
1. **Chunk schemes (~500 tokens with overlap):**
   ```bash
   python scripts/chunk_schemes.py
   ```
2. **Build and persist the FAISS vector index:**
   ```bash
   python scripts/build_vector_store.py
   ```
3. **Run 10-Question Retrieval Quality Evaluation:**
   ```bash
   python scripts/test_retrieval.py
   ```
4. **Test Multilingual RAG Chain (Gujarati & Hindi):**
   ```bash
   python scripts/test_multilingual.py
   ```
5. **Run End-to-End Test Suite:**
   ```bash
   python scripts/test_e2e_rag.py
   ```

### Gemini API Configuration
Copy `.env.example` to `.env` and set `GOOGLE_API_KEY`:
```ini
GOOGLE_API_KEY=your_gemini_api_key_here
```
When configured, Setu AI automatically utilizes Google's `models/text-embedding-004` and `gemini-1.5-flash`. When unconfigured, it runs in a fast, deterministic offline multilingual embedding and generative answering mode.

---

## Milestone 4: Backend API (FastAPI)

Setu AI provides a production-grade FastAPI REST backend integrating PostgreSQL, the FAISS vector index, multilingual RAG, personalized farmer eligibility rule evaluation, and user profile management.

### Architecture
- **`backend/main.py`**: FastAPI app entrypoint with CORS, lifespan handlers, global exception handling, and health check.
- **`backend/routers/`**:
  - `/schemes/list` & `/schemes/{id}`: Returns all schemes from PostgreSQL with pagination, state, and search filters.
  - `/ask`: Multilingual RAG question-answering with scheme citations (English, Gujarati, Hindi).
  - `/eligibility-check`: Rule engine matching land size, income, state, category, age, and occupation against structured scheme criteria with detailed reasons.
  - `/profile`: PostgreSQL-backed profile management (Create, Read, Update, and Tailored Eligible Schemes).
- **`backend/models/`**: SQLAlchemy models (`Scheme`, `EligibilityRule`, `User`, `UserProfile`) and Pydantic schemas.
- **`backend/services/`**: Modular domain services (`SchemeService`, `RagService`, `EligibilityService`, `ProfileService`).
- **`backend/tests/`**: Comprehensive pytest test suite covering all endpoints with 100% pass rate.

### Starting the FastAPI Server:
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive API documentation is accessible at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Running the API Test Suite:
```bash
pytest backend/tests -v
```

---

## Milestone 5: Frontend (Streamlit MVP)

Setu AI provides an intuitive, mobile-friendly Streamlit web application tailored for Indian and Gujarati farmers.

### Features
- **Multilingual Support**: Instant toggle between **English**, **ગુજરાતી (Gujarati)**, and **हिंदी (Hindi)** across all headers, form inputs, result badges, and assistant interactions.
- **Farmer Profile Evaluation**: Input landholding (with automatic Hectares ⇄ Acres conversion), annual income, state, social category, occupation, age, and gender. Includes 1-click sample demo profiles for rapid testing.
- **Visual Eligibility Results**: Evaluates farmer profile against all schemes in real time, displaying match score percentages, key financial benefits, reasons for qualification (green checkmarks), criteria breakdowns, and direct official application portal links.
- **Conversational Assistant (`/ask`)**: Grounded multilingual RAG chat interface with quick suggestion chips, official scheme citations, and link references.
- **All Schemes Directory**: Searchable repository of central and Gujarat agricultural schemes with real-time text and state filters.
- **Profile Persistence**: Optional mobile-number-based profile save and retrieval backed by PostgreSQL.

### Starting the Frontend:
1. Ensure the FastAPI backend is running:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
   ```
2. Launch the Streamlit application:
   ```bash
   streamlit run frontend/app.py
   ```
3. Open in your browser: `http://localhost:8501`

---

## Milestone 6: Real User Testing & Refinement

Setu AI was validated across **8 realistic farmer personas** (smallholders, cattle rearers, marginal tribal farmers, senior citizens, and out-of-state farmers) to eliminate accuracy discrepancies and streamline user flow.

### Refinements & Fixes Implemented:
- **Occupation Harmonization**: Fixed false disqualifications for cattle rearers and dairy farmers on Kisan Credit Card (KCC) and Dairy Entrepreneurship Development Scheme (DEDS).
- **Landless Applicant Safeguard**: Added mandatory landholding requirement checks for direct land-title-based subsidies (PM-KISAN, PM-KMY), properly directing landless applicants to social security programs (MGNREGA, PMAY-G).
- **Mixed Farming Support**: Added "Farmer & Cattle Rearer (Mixed Farming)" profile option matching 85% of Gujarat agrarian households.
- **In-Results Filtering & Search**: Instant keyword and category filtering (`Income Support`, `Credit & Loans`, `Animal Husbandry`) within evaluated scheme results.
- **WhatsApp / SMS Shareable Summary**: One-click formatted summary generation for sharing with local Gram Panchayat VCEs.
- **1-Click Document & Application Chat Actions**: Direct follow-up action buttons on scheme cards for document requirements and portal steps.
- **Automated Test Suite**: 31 comprehensive tests with 100% pass rate (`pytest backend/tests -v`).


