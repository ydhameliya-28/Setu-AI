# Setu AI - Next.js Frontend 🌾⚡

Modern, accessible, mobile-first Web Application for **Setu AI** (સેતુ / सेतु) — bridging Indian farmers to government agricultural schemes, real-time APMC Mandi rates, weather risk alerts, and local service centers.

Built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**.

---

## 🌟 Key Features

1. **Farmer Profile & Instant Eligibility Evaluator**:
   - Comprehensive profiling: State, District, Landholding Size with unit conversion (Acres, Hectares, Bigha, Guntha), Category (GEN/OBC/SC/ST), Annual Income, and Occupations (Farmer, Cattle Rearer, Landless Laborer, etc.).
   - Instant 1-click Demo Personas (Marginal Farmer, Cattle Rearer, Women Agri-Entrepreneur).
   - Clear eligibility cards with transparent rule-by-rule matching explanations and deadline alerts.

2. **1-Click Printable Application Kit**:
   - Generates an official, printable farmer scheme kit complete with required documents checklist, step-by-step submission instructions, and direct portal links.
   - Clean CSS print styling formatted for A4 printing or PDF download.

3. **Multilingual AI Voice & Chat Assistant**:
   - Grounded RAG conversational interface connected to `/ask`.
   - Web Speech API speech-to-text dictation (Gujarati, Hindi, English).
   - Browser speech synthesis audio narration for low-literacy farmers.
   - Quick query suggestion chips for common farmer inquiries.

4. **APMC Mandi Bhav & Weather Advisory Hub**:
   - District-filtered APMC market commodity rates with daily price trends.
   - PMFBY weather risk advisories and crop-protection action alerts.

5. **Local Resource Center & Dealer Locator**:
   - Instant search for nearest Krishi Vigyan Kendras (KVK), CSC Jan Seva Kendras, and certified farm equipment / solar pump dealers.
   - Direct phone helpline calling and interactive map directions.

6. **Indic Multilingualism & Offline Resilience**:
   - Native UI translations in **English**, **Gujarati (ગુજરાતી)**, and **Hindi (हिंदी)**.
   - Graceful offline fallback dataset: The UI remains fully functional even when the backend API is offline or disconnected.

---

## 📁 Directory Structure

```text
frontend/
├── public/                 # Static assets and icons
├── src/
│   ├── app/
│   │   ├── globals.css     # Tailwind styling & print layouts
│   │   ├── layout.tsx      # Root HTML layout & fonts
│   │   └── page.tsx        # Main application page & navigation state
│   ├── components/
│   │   ├── Navbar.tsx      # Top bar, backend status pill & language toggle
│   │   ├── ProfileForm.tsx # Farmer profile questionnaire & unit converters
│   │   ├── ResultsView.tsx # Eligible schemes, benefits & PDF kit generator
│   │   ├── ChatView.tsx    # Conversational RAG assistant with STT & TTS
│   │   ├── MandiView.tsx   # APMC Mandi Bhav rates & weather advisories
│   │   ├── LocatorView.tsx # KVK & Jan Seva Kendra center locator
│   │   └── SchemeExplorer.tsx # Scheme directory search & filter catalog
│   └── lib/
│       ├── api.ts          # Resilient backend API client with timeouts & fallbacks
│       ├── fallbackData.ts # Bundled offline fallback schemes, prices & centers
│       ├── translations.ts # Full multilingual UI copy dictionary (EN, GU, HI)
│       └── types.ts        # TypeScript interfaces & domain models
├── .env.example            # Environment variable template
├── .gitignore              # Node & Next.js exclusion rules
├── Dockerfile              # Multi-stage standalone production container
├── next.config.js          # Next.js configuration (standalone output)
├── package.json            # Node.js dependencies and scripts
├── postcss.config.js       # PostCSS plugins
├── tailwind.config.js      # Tailwind CSS design system tokens
└── tsconfig.json           # Strict TypeScript configuration
```

---

## 🚀 Quickstart & Local Setup

### 1. Prerequisites
- **Node.js**: v18.17+ or v20+
- **npm**: v9+ (or `pnpm` / `yarn`)

### 2. Installation
```bash
cd frontend
npm install
```

### 3. Environment Configuration
Create a `.env.local` file:
```bash
cp .env.example .env.local
```
Configure your backend API URL (defaults to `http://localhost:8000`):
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build
```bash
npm run build
npm run start
```

---

## 🐳 Docker Deployment

Build and run the standalone container:
```bash
docker build -t setu-ai-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://localhost:8000 setu-ai-frontend
```
Or run both Frontend and Backend with docker-compose from the project root:
```bash
docker-compose up --build
```

