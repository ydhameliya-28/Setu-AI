# 💼 Setu AI — Portfolio & Resume Assets

This guide contains copy-pasteable, professionally formatted assets to showcase **Setu AI** on your resume, LinkedIn profile, personal portfolio website, and GitHub profile.

---

## 📄 1. Resume Bullet Points

### Option A: For AI / Machine Learning / GenAI Roles
- **Engineered Setu AI**, a multilingual GenAI agritech platform bridging government subsidy access for 140M+ Indian farmers in English, Gujarati, and Hindi.
- **Architected a grounded RAG pipeline** using LangChain, Google Gemini 1.5 Flash, and FAISS vector indexing across 25+ tokenized Central and State scheme documents, achieving 100% citation grounding with official portal URLs.
- **Developed a deterministic multi-criteria rule engine** in FastAPI evaluating landholding, annual income, social category, and occupation to reduce applicant disqualification rates.
- **Implemented dual-engine resiliency**, featuring automatic cloud PostgreSQL (Neon/Supabase) to local SQLite failover and Gemini API to offline multilingual semantic matching.
- **Built and deployed a mobile-responsive Streamlit interface** with dynamic language switching, real-time match scoring, and WhatsApp-shareable eligibility summaries.

### Option B: For Full-Stack / Backend Software Engineering Roles
- **Designed and deployed a production-grade FastAPI REST API** with modular architecture, OpenAPI documentation, and 9 live endpoints achieving <40ms response latency.
- **Integrated relational PostgreSQL database** via SQLAlchemy 2.0 with connection pooling, health probes, and cloud-ready URI normalization for serverless deployments on Neon and Supabase.
- **Created a token-aware document chunking pipeline** (~500 tokens with 50-token overlap) and vector search interface utilizing FAISS and semantic embeddings.
- **Achieved 100% test pass rate across 31 automated pytest cases**, covering multilingual query validation, edge-case eligibility filtering, and profile persistence flows.
- **Containerized services using Docker and automated cloud deployment** via Render Blueprints (`render.yaml`) and Streamlit Community Cloud with CI/CD readiness.

---

## 🌐 2. Personal Portfolio Site — Project Card & Case Study

### Card Overview (Quick View)
- **Project Title:** Setu AI — Multilingual Agritech Scheme Assistant
- **Tagline:** Empowering India's farmers through personalized AI scheme discovery and instant eligibility evaluation.
- **Tech Stack:** Python, FastAPI, Streamlit, LangChain, FAISS, Google Gemini, PostgreSQL, Docker.
- **Key Metrics:**
  - 🌐 **3 Languages:** English, ગુજરાતી (Gujarati), हिंदी (Hindi)
  - ⚡ **<40ms** rule evaluation response time
  - 🎯 **100%** grounded scheme citations with official portal links
  - 🧪 **31/31** automated test cases passing

### Project Case Study (Long Form)

#### The Problem
Indian farmers frequently miss out on over ₹2,00,000 Crore in annual agricultural subsidies due to fragmented state and central portals, dense bureaucratic jargon, and language barriers. Rural farmers routinely lose time and wages traveling to district headquarters only to find they are disqualified due to minor criteria restrictions.

#### Technical Architecture
1. **Frontend:** Streamlit web app styled with custom CSS tokens, featuring a 1-click language toggle, farmer profile evaluation form, and conversational assistant.
2. **Backend:** FastAPI microservices architecture with domain-driven services (`SchemeService`, `RagService`, `EligibilityService`, `ProfileService`).
3. **Data & AI Layer:** FAISS vector store indexing official scheme guidelines; Google Gemini 1.5 Flash generating context-grounded responses in vernacular languages; PostgreSQL persisting farmer profiles and structured eligibility criteria.
4. **Resiliency:** Dual-layer architecture: cloud PostgreSQL with automatic fallback to local SQLite, and Google Gemini with offline multilingual semantic fallback.

---

## 🐙 3. GitHub Profile README Showcase Snippet

Paste this block directly into your personal `github-username/README.md`:

```markdown
### 🌾 Featured Project: Setu AI (સેતુ / सेतु)
**Multilingual Agritech Scheme Assistant for India's Farmers**

[![Live Demo](https://img.shields.io/badge/Demo-Streamlit%20Cloud-FF4B4B?logo=streamlit&logoColor=white)](https://share.streamlit.io)
[![API Docs](https://img.shields.io/badge/API%20Docs-FastAPI-009688?logo=fastapi&logoColor=white)](http://localhost:8000/docs)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-181717?logo=github&logoColor=white)](https://github.com/your-username/setu-ai)

Setu AI solves the agricultural subsidy access problem for rural farmers across India. By combining Retrieval-Augmented Generation (RAG) with a deterministic eligibility rule engine, farmers can instantly discover and evaluate schemes in their native language (**English**, **ગુજરાતી**, **हिंदी**).

- 🚜 **Automated Eligibility Engine:** Instant evaluation of landholding, income, category, and occupation with transparent qualification reasons.
- 💬 **Grounded Vernacular RAG:** Multilingual question-answering with official department citations and application portal links.
- ⚡ **Production Architecture:** FastAPI, PostgreSQL (Neon), FAISS, LangChain, Google Gemini 1.5 Flash, and Streamlit.

👉 [Explore the Setu AI Repository](https://github.com/your-username/setu-ai)
```
