# 📱 Setu AI — Social Launch & Announcement Templates

Use these copy-pasteable social media posts to announce the launch of **Setu AI** on LinkedIn and Twitter (X).

---

## 👔 1. LinkedIn Launch Post

### Headline / Hook:
> **Over 140 million agricultural households in India qualify for government farming subsidies. Yet, billions of rupees go unclaimed every year because official guidelines are locked behind bureaucratic jargon, fragmented portals, and language barriers.**
>
> To help bridge this divide, I built **Setu AI (સેતુ / सेतु)** — a multilingual AI agritech assistant designed specifically for smallholders, marginal farmers, and rural entrepreneurs. 🌾🇮🇳

### Body Text:

```
🌾 Why Setu AI?
In rural India, a smallholder farmer in Gujarat often spends an entire day traveling to the Taluka office or cyber cafe to apply for a scheme like PM-KISAN, Kisan Credit Card, or Suryashakti Kisan Yojana — only to discover they are ineligible due to land ceiling or category rules.

I wanted to make discovering and applying for agricultural schemes as simple as asking a question in your mother tongue.

💡 What Setu AI does:
1️⃣ Multilingual Intelligence: Speaks English, ગુજરાતી (Gujarati), and हिंदी (Hindi).
2️⃣ Instant Eligibility Evaluation: Matches farmer landholding, income, state, category, age, and occupation against verified scheme criteria in milliseconds with transparent reasons.
3️⃣ Grounded RAG Chat: Answers questions using official scheme documents, citing verified department sources and official application links (no hallucinations).
4️⃣ Offline & Cloud Resilient: Runs seamlessly on cloud PostgreSQL (Neon/Supabase) with automatic fallback to local SQLite, and Google Gemini with offline semantic matching.

🛠️ The Tech Stack:
• Backend: FastAPI (REST API with 9 production endpoints)
• Frontend: Streamlit (mobile-responsive UI with custom styling)
• LLM & Embeddings: Google Gemini 1.5 Flash & text-embedding-004 via LangChain
• Vector Store: FAISS (CPU)
• Database: PostgreSQL (SQLAlchemy 2.0)
• Testing: Pytest (31 automated unit & integration tests)

📊 Early Impact & Testing:
We tested Setu AI across 8 realistic rural farmer personas (smallholders, cattle rearers, tribal women farmers, senior citizens). It cut scheme discovery time from ~45 minutes to under 30 seconds.

📽️ Demo Video & Code:
• GitHub: https://github.com/your-username/setu-ai
• Live Demo: https://your-streamlit-app.streamlit.app

If you work in Agritech, rural development, or with Common Service Centers (CSCs) and NGOs in Gujarat/India, I'd love to connect and pilot Setu AI with your field workers!

#ArtificialIntelligence #Agritech #GenAI #FastAPI #Streamlit #LangChain #MachineLearning #Python #MakeInIndia #RuralInnovation
```

---

## 🐦 2. Twitter / X Launch Thread

### Tweet 1 (Hook & Video):
> 🚜 Over 140 million farmers in India qualify for agricultural subsidies, but navigating official schemes is a maze of jargon and fragmented portals.
>
> Introducing **Setu AI** — a multilingual agritech assistant in English, ગુજરાતી, and हिंदी.
>
> 🧵 Here is how I built it using @FastAPI, @Streamlit, and @GoogleAI:
> *(Attach `docs/screenshots/setu_demo_video.webp`)*

### Tweet 2 (The Problem):
> 2/ In states like Gujarat, farmers must navigate i-Khedut, Agrisnet, and Central portals.
> 
> Many spend a day traveling to district offices only to get rejected due to small eligibility clauses (land size, age, social category).
> 
> Setu AI evaluates qualification in under 40ms.

### Tweet 3 (The Architecture):
> 3/ 🏗️ Architecture:
> • REST API: FastAPI with 9 endpoints
> • Retrieval: LangChain + FAISS vector store with 500-token chunking
> • LLM: Google Gemini 1.5 Flash for grounded vernacular answers
> • Database: PostgreSQL on @neondatabase with automatic local SQLite fallback

### Tweet 4 (Grounded RAG):
> 4/ Hallucinations in rural welfare advice can cost a family real money.
> 
> That's why Setu AI enforces strict grounding: every answer provides the official department citation, qualification reasons, and direct links to government application portals.

### Tweet 5 (Call to Action):
> 5/ The project is 100% open-source and tested with 31 automated test cases.
> 
> Looking to pilot Setu AI with rural NGOs and Common Service Center (CSC) operators in Gujarat!
> 
> 🔗 GitHub: https://github.com/your-username/setu-ai
> 🌾 Try it out and let me know your thoughts!
