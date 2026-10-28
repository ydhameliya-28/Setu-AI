# 🗺️ Setu AI — Phase 2 Roadmap & Architectural Reflection

This document reflects on field feedback gathered during user testing and outlines the strategic architectural roadmap for the next phase of **Setu AI**.

---

## 🔍 1. Strategic Reflection: Next.js Migration vs. Scheme Domain Expansion

When planning the next phase of development, we evaluated two distinct directions based on feedback from rural testers, CSC operators, and field coordinators:

```
                    ┌────────────────────────────────────────────────────────┐
                    │               Strategic Dilemma: Where Next?           │
                    └───────────────────────────┬────────────────────────────┘
                                                │
                 ┌──────────────────────────────┴──────────────────────────────┐
                 ▼                                                             ▼
  ┌───────────────────────────────┐                             ┌───────────────────────────────┐
  │ Option 1: Frontend Migration  │                             │ Option 2: Domain Expansion    │
  │ Streamlit ➔ Next.js / PWA     │                             │ MSME, Veteran, & Welfare      │
  └──────────────┬────────────────┘                             └──────────────┬────────────────┘
                 │                                                             │
     • Native Progressive Web App                                  • Broadens target demographic
     • Voice input for semi-literate                               • Covers non-farming rural youth
     • Ultra-low latency on 2G/3G                                  • Increases total subsidy value
     • Better mobile touch UX                                      • More complex rule maintenance
```

### Analysis of User Feedback
During user persona testing and discussions with Village Level Entrepreneurs (VCEs):
1. **The Literacy & Accessibility Hurdle:** Over 40% of marginal farmers struggle to type Gujarati or Hindi queries on smartphone keyboards. Several testers explicitly asked: *"Can I just speak into the phone and get an answer?"*
2. **Connectivity in the Field:** Rural field workers operating in tribal villages frequently encounter patchy 2G/3G connectivity. Streamlit's WebSocket architecture, while great for rapid prototyping, reloads the entire script state on connection drops.
3. **Domain Needs:** While MSME schemes (PMEGP, Mudra loans) were requested by rural youth and small shop owners, the immediate pain point for the primary user base (smallholder farmers) is **accessibility and ease of application**.

---

## 🎯 2. The Decision: A User-First Phased Strategy

Rather than choosing between frontend modernization and domain expansion as an either/or, we adopt a **user-first 3-phase execution roadmap**:

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ Phase 2A (Immediate — Weeks 1-4): Accessibility & Voice Layer                     │
│ • WhatsApp Bot Integration (Twilio / Meta Cloud API)                              │
│ • Voice-to-Text (Bhashini AI / Whisper) for Gujarati & Hindi spoken queries       │
└────────────────────────────────────────┬──────────────────────────────────────────┘
                                         │
                                         ▼
┌───────────────────────────────────────────────────────────────────────────────────┐
│ Phase 2B (Near-Term — Weeks 5-8): Modern Frontend Migration                       │
│ • Next.js 15 (App Router) + TailwindCSS Progressive Web App (PWA)                │
│ • Offline-first caching with IndexedDB for poor rural connectivity               │
│ • Fast, touch-friendly mobile UX for smartphone browsers                          │
└────────────────────────────────────────┬──────────────────────────────────────────┘
                                         │
                                         ▼
┌───────────────────────────────────────────────────────────────────────────────────┐
│ Phase 2C (Medium-Term — Weeks 9-12): Scheme Domain Expansion                      │
│ • Rural MSME Module: PMEGP, Mudra, Stand-Up India, Khadi Gramodyog                │
│ • Veteran & Pensioner Module: Old-age agricultural pension, PM-KMY, Disability    │
│ • Document Pre-Screening: OCR upload for 7/12 Land Records (AnyRoR) & Aadhaar     │
└───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 📋 3. Detailed Phase Breakdown

### Phase 2A: Voice & Conversational Channels (Highest User Impact)
- **Problem Solved:** Overcomes typing barriers for non-tech-savvy farmers.
- **Key Deliverables:**
  1. **Bhashini / Whisper Voice Integration:** Microphone button on chat interface that translates Gujarati/Hindi speech directly into text queries.
  2. **WhatsApp Bot Webhook:** Expose a FastAPI webhook for WhatsApp Business API, allowing farmers to send voice notes or text directly to a dedicated WhatsApp number.
  3. **Text-to-Speech (TTS):** Read out scheme benefits in natural Gujarati or Hindi audio.

### Phase 2B: Next.js PWA Frontend Migration (Performance & Reliability)
- **Why Migrate from Streamlit to Next.js?**
  - **Cold Start & State:** Streamlit requires continuous Python runtime memory per active user session; Next.js renders static/SSR pages with minimal server overhead.
  - **PWA Capabilities:** Can be "Installed" directly on Android home screens like a native mobile app.
  - **Local Storage / Offline:** Saves farmer profile and evaluated results locally using IndexedDB, so farmers can view their qualified schemes even when completely offline in the fields.
- **Tech Stack:** Next.js 15, TypeScript, TailwindCSS, Lucide Icons, Shadcn UI.

### Phase 2C: Domain Expansion (MSME & Social Security Modules)
- **Module 1: Rural MSME & Village Enterprise:**
  - Micro-enterprise subsidies (flour mills, tractor repair, honey bee keeping, spice processing).
  - PM Mudra Yojana (Shishu, Kishore, Tarun loan brackets).
  - PMEGP (Prime Minister Employment Generation Programme).
- **Module 2: Veteran & Social Security Welfare:**
  - PM Kisan Maandhan Yojana (PM-KMY) retirement pension.
  - Pradhan Mantri Awas Yojana - Gramin (PMAY-G) housing subsidy.
  - State tribal welfare and widow pension schemes.
- **Module 3: Document Verification (OCR):**
  - Instant parsing of Gujarat **7/12 (Satbara) & 8A land records** from the AnyRoR portal to auto-fill exact landholding in Hectares without manual farmer input.

---

## 📈 4. Success Metrics for Phase 2

| Metric | Target | Measurement Method |
| :--- | :--- | :--- |
| **Voice Adoption** | >50% of rural queries via audio | Telemetry on audio input triggers vs. typed queries |
| **Mobile PWA Load Time** | <1.2 seconds on 3G network | Google Lighthouse Mobile Audit |
| **Disqualification Reduction** | >75% reduction in invalid applications | Pilot feedback surveys from partner CSC kiosks |
| **Pilot Engagement** | >1,000 farmers screened across 3 partner NGOs | Aggregated anonymous `/eligibility-check` counts |
