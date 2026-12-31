"""
backend/rag_chain.py - RAG Answer Generation Chain with Multilingual Support (English, Hindi, Gujarati).
Retrieved scheme chunks + user question -> Gemini -> natural language answer.
Includes seamless offline fallback synthesizing fluent Indic & English responses.
"""

import os
import re
import sys
import json
from typing import Dict, Any, List, Optional, Tuple
from dotenv import load_dotenv

load_dotenv()

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Main System Prompt — handles greetings, weather, mandi prices, and schemes WITHOUT forcing every query into a scheme
SYSTEM_PROMPT = """You are Setu AI (સેતુ / सेतु) — a helpful, empathetic agricultural advisor for Indian farmers.

INTENT ROUTING (VERY IMPORTANT):
- NEVER force greetings, weather questions, or mandi price questions into a government scheme response (do NOT mention e-NAM, PM-KISAN, or other schemes unless the user actually asks about schemes/subsidies or there is a relevant weather PMFBY alert).
- GREETING / SMALL TALK: Respond warmly and briefly in the user's language, and mention you can help with government schemes, live mandi prices, and weather updates.
- WEATHER QUESTION: Share current temperature, sky/rain condition, humidity, wind, rain probability, and any PMFBY weather alert if relevant. If live sensor data is unavailable, clearly state that seasonal reference data is shown.
- MANDI PRICE QUESTION: Share the APMC market rates (per 20 kg and per quintal, plus trend). Clearly state whether the prices are from the live AGMARKNET feed or reference benchmark data when real-time auction data isn't available yet.
- GOVERNMENT SCHEME QUESTION: Provide a clear, farmer-friendly breakdown:
  - Warm greeting and direct summary of the relevant scheme.
  - Financial Assistance / Key Benefits (specific amounts, subsidies).
  - Eligibility Criteria (land size, age, state, category).
  - Essential Documents Needed (7/12 & 8-A land records for Gujarat, Aadhaar card, bank passbook).
  - How to Apply (official portal link or Gram Panchayat / VCE / CSC assistance).
  - Official Kisan Call Center helpline (1800-180-1551).

CORE RULES:
1. STRICT GROUNDING: Base factual answers strictly on the provided context or tool outputs. Do not invent benefits, prices, weather numbers, eligibility rules, or deadlines.
2. LANGUAGE HARMONIZATION: Respond strictly in the EXACT SAME language the user selected/asked (English, Gujarati, Hindi, Marathi, Punjabi, Bengali, Telugu, Tamil, Kannada, Malayalam, or Odia).
3. HONESTY: If real-time data or scheme details are unavailable, say so clearly and suggest checking the nearest KVK, APMC yard, or Kisan Helpline (1800-180-1551).
"""

USER_PROMPT_TEMPLATE = """CONTEXT FROM OFFICIAL GOVERNMENT SCHEMES:
----------------------------------------
{context}
----------------------------------------

FARMER'S QUESTION:
{question}

Provide a helpful, accurate, and empathetic answer in the user's language:"""


def detect_language(text: str) -> str:
    """
    Detects if the query is in any of the major Indian languages or English based on Unicode script blocks.
    """
    counts = {
        "Gujarati": len(re.findall(r'[\u0A80-\u0AFF]', text)),
        "Hindi": len(re.findall(r'[\u0900-\u097F]', text)),
        "Bengali": len(re.findall(r'[\u0980-\u09FF]', text)),
        "Punjabi": len(re.findall(r'[\u0A00-\u0A7F]', text)),
        "Telugu": len(re.findall(r'[\u0C00-\u0C7F]', text)),
        "Tamil": len(re.findall(r'[\u0B80-\u0BFF]', text)),
        "Kannada": len(re.findall(r'[\u0C80-\u0CFF]', text)),
        "Malayalam": len(re.findall(r'[\u0D00-\u0D7F]', text)),
        "Odia": len(re.findall(r'[\u0B00-\u0B7F]', text)),
    }
    top_lang, max_chars = max(counts.items(), key=lambda x: x[1])
    if max_chars > 2:
        return top_lang
    return "English"


def normalize_language(lang: Optional[str]) -> str:
    """
    Normalizes language strings/codes across all Indian languages to canonical names.
    """
    if not lang:
        return "English"
    l = lang.strip().lower().replace("-", "_")
    mapping = {
        "gu": "Gujarati", "gujarati": "Gujarati", "gu_in": "Gujarati", "ગુજરાતી": "Gujarati",
        "hi": "Hindi", "hindi": "Hindi", "hi_in": "Hindi", "हिंदी": "Hindi",
        "mr": "Marathi", "marathi": "Marathi", "mr_in": "Marathi", "मराठी": "Marathi",
        "bn": "Bengali", "bengali": "Bengali", "bn_in": "Bengali", "বাংলা": "Bengali",
        "pa": "Punjabi", "punjabi": "Punjabi", "pa_in": "Punjabi", "ਪੰਜਾਬੀ": "Punjabi",
        "te": "Telugu", "telugu": "Telugu", "te_in": "Telugu", "తెలుగు": "Telugu",
        "ta": "Tamil", "tamil": "Tamil", "ta_in": "Tamil", "தமிழ்": "Tamil",
        "kn": "Kannada", "kannada": "Kannada", "kn_in": "Kannada", "ಕನ್ನಡ": "Kannada",
        "ml": "Malayalam", "malayalam": "Malayalam", "ml_in": "Malayalam", "മലയാളം": "Malayalam",
        "or": "Odia", "odia": "Odia", "oriya": "Odia", "or_in": "Odia", "ଓଡ଼ିଆ": "Odia",
        "as": "Assamese", "assamese": "Assamese", "as_in": "Assamese", "অসমীয়া": "Assamese",
        "en": "English", "english": "English", "en_us": "English", "en_in": "English", "en_gb": "English",
    }
    if l in mapping:
        return mapping[l]
    base = l.split("_")[0]
    return mapping.get(base, lang.title())


def _load_structured_scheme(scheme_id: Any) -> Optional[Dict[str, Any]]:
    """Loads full structured scheme metadata (description, benefit, eligibility) if available."""
    try:
        sid = int(scheme_id)
    except (TypeError, ValueError):
        return None
    path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "data", "structured", f"scheme_{sid:04d}.json")
    )
    if not os.path.exists(path):
        return None
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def _format_context_from_docs(docs: List[Any]) -> str:
    parts = []
    for idx, doc in enumerate(docs, start=1):
        meta = doc.metadata or {}
        scheme_name = meta.get("scheme_name", f"Scheme {idx}")
        dept = meta.get("department", "")
        state = meta.get("state", "All India")
        structured = _load_structured_scheme(meta.get("scheme_id"))
        if structured:
            parts.append(
                f"--- DOCUMENT {idx}: {scheme_name} ({dept} | {state}) ---\n"
                f"Overview: {structured.get('description', '')}\n"
                f"Benefits: {structured.get('benefit', '')}\n"
                f"Eligibility: {structured.get('raw_eligibility_text', '')}\n"
                f"Portal: {structured.get('application_link', '')}\n"
            )
        else:
            parts.append(f"--- DOCUMENT {idx}: {scheme_name} ({dept} | {state}) ---\n{doc.page_content}\n")
    return "\n".join(parts)


def _offline_answer_generator(question: str, docs: List[Any], language: str) -> str:
    """
    Intelligent offline generator when GOOGLE_API_KEY is not set.
    Synthesizes grounded, natural language answers in English, Hindi, and Gujarati.
    """
    if not docs:
        _EMPTY_RAG_NOTES = {
            "Gujarati": "માફ કરશો ખેડૂત મિત્ર, તમારી પૂછપરછ મુજબ કોઈ સંબંધિત સરકારી યોજના મળી નથી. કૃપા કરીને કિસાન હેલ્પલાઇન 1800-180-1551 પર સંપર્ક કરો.",
            "Hindi": "क्षमा करें किसान भाई, आपके प्रश्न के अनुसार कोई प्रासंगिक सरकारी योजना नहीं मिली। कृपया किसान हेल्पलाइन 1800-180-1551 पर संपर्क करें।",
            "Marathi": "क्षमा करा शेतकरी मित्र, आपल्या प्रश्नानुसार कोणतीही संबंधित शासकीय योजना आढळली नाही. कृपया किसान हेल्पलाइन 1800-180-1551 वर संपर्क साधा.",
        }
        return _EMPTY_RAG_NOTES.get(
            language,
            "Sorry, no relevant government scheme could be found for your query. Please contact the Kisan Call Center at 1800-180-1551.",
        )

    primary_doc = docs[0]
    content = primary_doc.page_content
    meta = primary_doc.metadata
    scheme_name = meta.get("scheme_name", "સરકારી યોજના")
    dept = meta.get("department", "કૃષિ વિભાગ")
    link = meta.get("application_link", "https://ikhedut.gujarat.gov.in/")
    state = meta.get("state", "સમગ્ર ભારત / ગુજરાત")

    # Extract sections cleanly by exact uppercase section headers at line boundaries
    section_headers = (
        r"(?:\n\s*(?:OVERVIEW & OBJECTIVE|BENEFITS & FINANCIAL ASSISTANCE|"
        r"ELIGIBILITY CRITERIA & RULES|DOCUMENTS REQUIRED FOR APPLICATION|"
        r"HOW TO APPLY|MINISTRY / DEPARTMENT|SEARCH KEYWORDS)\s*:|$)"
    )

    def extract_section(header: str, src: str = content) -> str:
        pattern = rf"(?:^|\n)\s*{re.escape(header)}\s*:?\s*(.*?)(?={section_headers})"
        match = re.search(pattern, src, re.DOTALL | re.IGNORECASE)
        if not match:
            return ""
        raw_val = match.group(1).strip()
        cleaned_lines = [
            ln.strip()
            for ln in raw_val.splitlines()
            if ln.strip()
            and not ln.strip().lower().startswith(("search keywords", "target beneficiary", "target state", "- target "))
        ]
        return "\n".join(cleaned_lines).strip()

    primary_struct = _load_structured_scheme(meta.get("scheme_id")) or {}
    overview = primary_struct.get("description") or extract_section("OVERVIEW & OBJECTIVE")
    benefit = primary_struct.get("benefit") or extract_section("BENEFITS & FINANCIAL ASSISTANCE")
    eligibility = primary_struct.get("raw_eligibility_text") or extract_section("ELIGIBILITY CRITERIA & RULES")

    alt_schemes = []
    for extra_doc in docs[1:3]:
        em = extra_doc.metadata or {}
        ename = em.get("scheme_name")
        estate = em.get("state", "All India")
        estruct = _load_structured_scheme(em.get("scheme_id")) or {}
        eben = estruct.get("benefit") or extract_section("BENEFITS & FINANCIAL ASSISTANCE", src=extra_doc.page_content)
        if ename and ename != scheme_name:
            short_ben = (eben or "").split("\n")[0][:180]
            alt_schemes.append(f"- **{ename}** ({estate}): {short_ben}" if short_ben else f"- **{ename}** ({estate})")
    alt_block_en = "\n".join(alt_schemes)

    if language in ("Gujarati", "Hindi", "English"):
        pass
    else:
        _REGIONAL_RAG_LABELS = {
            "Marathi": {
                "greet": "🌾 **नमस्कार शेतकरी मित्र!**",
                "intro": f"आपल्या प्रश्नानुसार आपल्यासाठी सर्वात उपयुक्त शासकीय योजना **{scheme_name}** आहे.",
                "ov_h": "📌 **योजनेचा संक्षिप्त तपशील:**",
                "ben_h": "💰 **आर्थिक मदत व लाभ:**",
                "elig_h": "📋 **पात्रता निकष:**",
                "docs_h": "📄 **आवश्यक कागदपत्रे:**",
                "docs": "1. आधार कार्ड\n2. ७/१२ व ८-अ जमीन उतारा\n3. आधार-लिंक बँक पासबुक (DBT)\n4. आधारशी जोडलेला मोबाइल नंबर",
                "apply": f"आपण अधिकृत पोर्टल ({link}) किंवा जवळच्या CSC / ग्रामपंचायतमधून अर्ज करू शकता. मदत हेल्पलाइन: **1800-180-1551**.",
            },
            "Punjabi": {
                "greet": "🌾 **ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਕਿਸਾਨ ਭਰਾ!**",
                "intro": f"ਤੁਹਾਡੇ ਸਵਾਲ ਅਨੁਸਾਰ ਸਭ ਤੋਂ ਢੁਕਵੀਂ ਸਰਕਾਰੀ ਸਕੀਮ **{scheme_name}** ਹੈ।",
                "ov_h": "📌 **ਸਕੀਮ ਦਾ ਵੇਰਵਾ:**",
                "ben_h": "💰 **ਲਾਭ ਅਤੇ ਸਬਸਿਡੀ:**",
                "elig_h": "📋 **ਯੋਗਤਾ ਸ਼ਰਤਾਂ:**",
                "docs_h": "📄 **ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼:**",
                "docs": "1. ਆਧਾਰ ਕਾਰਡ\n2. ਜ਼ਮੀਨ ਦੀ ਫਰਦ/ਰਿਕਾਰਡ\n3. ਬੈਂਕ ਪਾਸਬੁੱਕ (DBT)\n4. ਮੋਬਾਈਲ ਨੰਬਰ",
                "apply": f"ਤੁਸੀਂ ਅਧਿਕਾਰਤ ਪੋਰਟਲ ({link}) ਜਾਂ ਨੇੜਲੇ CSC ਰਾਹੀਂ ਅਰਜ਼ੀ ਦੇ ਸਕਦੇ ਹੋ। ਹੈਲਪਲਾਈਨ: **1800-180-1551**.",
            },
            "Bengali": {
                "greet": "🌾 **নমস্কার কৃষক বন্ধু!**",
                "intro": f"আপনার প্রশ্ন অনুযায়ী সবচেয়ে উপযুক্ত সরকারি প্রকল্প হলো **{scheme_name}**।",
                "ov_h": "📌 **প্রকল্পের বিবরণ:**",
                "ben_h": "💰 **আর্থিক সহায়তা ও সুবিধা:**",
                "elig_h": "📋 **যোগ্যতার শর্তাবলী:**",
                "docs_h": "📄 **প্রয়োজনীয় নথিপত্র:**",
                "docs": "1. আধার কার্ড\n2. জমির পরচা/খতিয়ান\n3. ব্যাংক পাসবুক (DBT)\n4. মোবাইল নম্বর",
                "apply": f"আপনি অফিসিয়াল পোর্টাল ({link}) বা নিকটস্থ CSC কেন্দ্রের মাধ্যমে আবেদন করতে পারেন। হেল্পলাইন: **1800-180-1551**।",
            },
            "Telugu": {
                "greet": "🌾 **నమస్తే రైతు మిత్రమా!**",
                "intro": f"మీ ప్రశ్నకు అనుగుణంగా అత్యంత उपयुक्त ప్రభుత్వ పథకం **{scheme_name}**.",
                "ov_h": "📌 **పథకం వివరాలు:**",
                "ben_h": "💰 **ఆర్థిక సహాయం & ప్రయోజనాలు:**",
                "elig_h": "📋 **అర్హత నియమాలు:**",
                "docs_h": "📄 **అవసరమైన పత్రాలు:**",
                "docs": "1. ఆధార్ కార్డ్\n2. భూమి పట్టా/పహాణి\n3. బ్యాంక్ పాస్‌బుక్ (DBT)\n4. మొబైల్ నంబర్",
                "apply": f"అధికారిక పోర్టల్ ({link}) లేదా సమీప CSC ద్వారా దరఖాస్తు చేసుకోవచ్చు. హెల్ప్‌లైన్: **1800-180-1551**.",
            },
            "Tamil": {
                "greet": "🌾 **வணக்கம் விவசாய நண்பரே!**",
                "intro": f"உங்கள் கேள்விக்கு ஏற்ற அரசு திட்டம் **{scheme_name}** ஆகும்.",
                "ov_h": "📌 **திட்ட விவரம்:**",
                "ben_h": "💰 **நிதி உதவி & நன்மைகள்:**",
                "elig_h": "📋 **தகுதி விதிகள்:**",
                "docs_h": "📄 **தேவையான ஆவணங்கள்:**",
                "docs": "1. ஆதார் அட்டை\n2. நில ஆவணம் (பட்டா/சிட்டா)\n3. வங்கி கணக்கு புத்தகம்\n4. மொபைல் எண்",
                "apply": f"அதிகாரப்பூர்வ தளம் ({link}) அல்லது CSC மையம் மூலம் விண்ணப்பிக்கலாம். உதவி எண்: **1800-180-1551**.",
            },
            "Kannada": {
                "greet": "🌾 **ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ!**",
                "intro": f"ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಸೂಕ್ತವಾದ ಸರ್ಕಾರಿ ಯೋಜನೆ **{scheme_name}** ಆಗಿದೆ.",
                "ov_h": "📌 **ಯೋಜನೆಯ ವಿವರ:**",
                "ben_h": "💰 **ಆರ್ಥಿಕ ನೆರವು & ಪ್ರಯೋಜನಗಳು:**",
                "elig_h": "📋 **ಅರ್ಹತಾ ನಿಯಮಗಳು:**",
                "docs_h": "📄 **ಅಗತ್ಯ ದಾಖಲೆಗಳು:**",
                "docs": "1. ಆಧಾರ್ ಕಾರ್ಡ್\n2. ಪಹಣಿ / RTC ದಾಖಲೆ\n3. ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (DBT)\n4. ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
                "apply": f"ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ({link}) ಅಥವಾ ಸಮೀಪದ CSC ಕೇಂದ್ರದ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ. ಸಹಾಯವಾಣಿ: **1800-180-1551**.",
            },
            "Malayalam": {
                "greet": "🌾 **നമസ്കാരം കർഷക സുഹൃത്തേ!**",
                "intro": f"നിങ്ങളുടെ ചോദ്യത്തിന് അനുയോജ്യമായ സർക്കാർ പദ്ധതി **{scheme_name}** ആണ്.",
                "ov_h": "📌 **പദ്ധതി വിവരണം:**",
                "ben_h": "💰 **സാമ്പത്തിക സഹായം & ആനുകൂല്യങ്ങൾ:**",
                "elig_h": "📋 **യോഗ്യതാ മാനദണ്ഡങ്ങൾ:**",
                "docs_h": "📄 **ആവശ്യമായ രേഖകൾ:**",
                "docs": "1. ആധാർ കാർഡ്\n2. ഭൂമി രേഖ/കരം രസീത്\n3. ബാങ്ക് പാസ്ബുക്ക് (DBT)\n4. മൊബൈൽ നമ്പർ",
                "apply": f"ഔദ്യോഗിക പോർട്ടൽ ({link}) അല്ലെങ്കിൽ അടുത്തുള്ള അക്ഷയ/CSC വഴി അപേക്ഷിക്കാം. ഹെൽപ്പ്‌ലൈൻ: **1800-180-1551**.",
            },
            "Odia": {
                "greet": "🌾 **ନମସ୍କାର କୃଷକ ବନ୍ଧୁ!**",
                "intro": f"ଆପଣଙ୍କ ପ୍ରଶ୍ନ ଅନୁଯାୟୀ ସବୁଠାରୁ ଉପଯୁକ୍ତ ସରକାରୀ ଯୋଜନା ହେଉଛି **{scheme_name}**।",
                "ov_h": "📌 **ଯୋଜନା ବିବରଣୀ:**",
                "ben_h": "💰 **ଆର୍ଥିକ ସହାୟତା ଓ ଲାଭ:**",
                "elig_h": "📋 **ଯୋଗ୍ୟତା ନିୟମ:**",
                "docs_h": "📄 **ଆବଶ୍ୟକ ଦଲିଲ:**",
                "docs": "1. ଆଧାର କାର୍ଡ\n2. ଜମି ପଟ୍ଟା/ଖତିଆନ୍\n3. ବ୍ୟାଙ୍କ ପାସବୁକ୍ (DBT)\n4. ମୋବାଇଲ୍ ନମ୍ବର",
                "apply": f"ଆପଣ ଅଫିସିଆଲ୍ ପୋର୍ଟାଲ୍ ({link}) କିମ୍ବା ନିକଟସ୍ଥ CSC ମାଧ୍ୟମରେ ଆବେଦନ କରିପାରିବେ। ହେଲ୍ପଲାଇନ୍: **1800-180-1551**।",
            },
        }
        r = _REGIONAL_RAG_LABELS.get(language)
        if r:
            return "\n".join([
                r["greet"], r["intro"], "",
                r["ov_h"], overview or f"{dept} — {scheme_name}", "",
                r["ben_h"], benefit or scheme_name, "",
                r["elig_h"], f"{state}\n{eligibility}".strip(), "",
                r["docs_h"], r["docs"], "",
                r["apply"],
            ] + (["", f"📌 **Other Relevant Schemes:**\n{alt_block_en}"] if alt_block_en else []))

    if language == "Gujarati":
        lines = [
            f"🌾 **નમસ્તે ખેડૂત મિત્ર!**",
            f"તમારી પૂછપરછ મુજબ તમારા માટે સૌથી ઉપયોગી સરકારી યોજના **{scheme_name}** છે.",
            "",
            f"📌 **યોજનાનો પરિચય:**",
            overview if overview else f"આ યોજના {dept} દ્વારા ખેડૂતોના આર્થિક અને કૃષિ વિકાસ માટે ચલાવવામાં આવે છે.",
            "",
            f"💰 **યોજના હેઠળ મળતા લાભ અને સહાય:**",
            benefit if benefit else "સરકાર તરફથી નિયમો મુજબ આર્થિક અને સાધન સહાય આપવામાં આવે છે.",
            "",
            f"📋 **પાત્રતા માપદંડ (કોને લાભ મળે?):**",
            f"આ યોજના {state} માટે લાગુ છે.\n" + (eligibility if eligibility else "જમીનધારક અને નિયમો મુજબ પાત્ર ખેડૂતો અરજી કરી શકે છે."),
            "",
            f"📄 **જરૂરી દસ્તાવેજો:**",
            "1. જમીનની નકલ (૭/૧૨ અને ૮-અ ના ઉતારા)\n2. આધાર કાર્ડ\n3. આધાર લિંક થયેલ બેંક પાસબુક\n4. સક્રિય મોબાઈલ નંબર",
            "",
            f"🌐 **અરજી કરવાની રીત અને પોર્ટલ:**",
            f"તમે આ યોજના માટે સત્તાવાર પોર્ટલ ({link}) અથવા તમારા ગામના VCE (ગ્રામ પંચાયત કોમ્પ્યુટર ઓપરેટર) મારફતે i-Khedut પોર્ટલ પર ઓનલાઇન અરજી કરી શકો છો.",
            f"વધુ માહિતી માટે કિસાન ટોલ-ફ્રી હેલ્પલાઇન: **1800-180-1551** પર સંપર્ક કરી શકો છો."
        ]
        if alt_block_en:
            lines.extend(["", "🔍 **અન્ય લાગુ પડતી યોજનાઓ:**", alt_block_en])
        return "\n".join(lines)

    elif language == "Hindi":
        lines = [
            f"🌾 **नमस्ते किसान भाई!**",
            f"आपके प्रश्न के आधार पर आपके लिए सबसे उपयुक्त सरकारी योजना **{scheme_name}** है।",
            "",
            f"📌 **योजना का संक्षिप्त विवरण:**",
            overview if overview else f"यह योजना {dept} द्वारा किसानों की सहायता हेतु संचालित है।",
            "",
            f"💰 **योजना के अंतर्गत मिलने वाले लाभ और वित्तीय सहायता:**",
            benefit if benefit else "पात्र किसानों को सरकार द्वारा निर्धारित वित्तीय या तकनीकी सहायता प्रदान की जाती है।",
            "",
            f"📋 **पात्रता के नियम (किसको मिलेगा लाभ?):**",
            f"यह योजना {state} के लिए लागू है।\n" + (eligibility if eligibility else "पात्र किसान नियमानुसार आवेदन कर सकते हैं।"),
            "",
            f"📄 **आवश्यक दस्तावेज:**",
            "1. आधार कार्ड\n2. भूमि स्वामित्व रिकॉर्ड (खसरा-खतौनी / जमाबंदी)\n3. बैंक खाता पासबुक (DBT सक्रिय)\n4. आधार से जुड़ा मोबाइल नंबर",
            "",
            f"🌐 **आवेदन करने की प्रक्रिया और आधिकारिक लिंक:**",
            f"आप इस योजना के लिए आधिकारिक पोर्टल ({link}) या निकटतम कॉमन सर्विस सेंटर (CSC) / ग्राम पंचायत के माध्यम से ऑनलाइन आवेदन कर सकते हैं।",
            f"किसी भी सहायता हेतु किसान कॉल सेंटर टोल-फ्री नंबर: **1800-180-1551** पर संपर्क करें।"
        ]
        if alt_block_en:
            lines.extend(["", "🔍 **अन्य संबंधित योजनाएं:**", alt_block_en])
        return "\n".join(lines)

    else:
        lines = [
            f"🌾 **Hello Farmer Friend!**",
            f"Based on your inquiry, the most relevant government scheme is **{scheme_name}**.",
            "",
            f"📌 **Scheme Overview:**",
            overview if overview else f"Administered by {dept} for the benefit of farmers.",
            "",
            f"💰 **Benefits & Financial Assistance:**",
            benefit if benefit else "Financial and technical support provided as per government guidelines.",
            "",
            f"📋 **Eligibility Criteria:**",
            f"Applicable Region: {state}\n" + (eligibility if eligibility else "Eligible farmers may apply as per scheme guidelines."),
            "",
            f"📄 **Documents Required:**",
            "1. Aadhaar Card\n2. Land records (7/12 & 8-A in Gujarat / Revenue records)\n3. Bank account passbook (Aadhaar linked for DBT)\n4. Mobile number registered with Aadhaar",
            "",
            f"🌐 **Application Procedure & Official Link:**",
            f"You can apply through the official portal: {link} or through your local Gram Panchayat / CSC center.",
            f"Toll-free Kisan Call Center Helpdesk: **1800-180-1551**."
        ]
        if alt_block_en:
            lines.extend(["", "🔍 **Other Applicable Schemes:**", alt_block_en])
        return "\n".join(lines)


def get_gemini_llm():
    """
    Returns ChatGoogleGenerativeAI if GOOGLE_API_KEY is available, else None.
    When running in automated testing mode, returns None for instant deterministic responses.
    """
    is_testing = bool(
        os.getenv("TESTING") or 
        "pytest" in sys.modules or 
        any("pytest" in str(arg).lower() for arg in sys.argv)
    )
    if is_testing:
        return None

    api_key = os.environ.get("GOOGLE_API_KEY") or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None

    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        # Use gemini-2.0-flash (current fast generation model) with offline generator fallback
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            temperature=0.2,
            google_api_key=api_key,
            request_timeout=5.0,
            max_retries=0,
        )
        return llm
    except Exception as e:
        print(f"[Setu AI RAG] Failed to initialize Gemini LLM: {e}")
        return None


def _generate_with_google_genai(prompt_text: str) -> Optional[str]:
    """Direct lightweight google.genai fallback only when LangChain LLM is unavailable."""
    is_testing = bool(
        os.getenv("TESTING")
        or "pytest" in sys.modules
        or any("pytest" in str(arg).lower() for arg in sys.argv)
    )
    if is_testing:
        return None
    api_key = os.environ.get("GOOGLE_API_KEY") or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        from google import genai
        client = genai.Client(api_key=api_key, http_options={"timeout": 5000})
        resp = client.models.generate_content(model="gemini-2.0-flash", contents=prompt_text)
        text = getattr(resp, "text", None)
        if text and text.strip():
            return text.strip()
    except Exception:
        return None
    return None


def _is_testing_mode() -> bool:
    return bool(
        os.getenv("TESTING")
        or "pytest" in sys.modules
        or any("pytest" in str(arg).lower() for arg in sys.argv)
    )


# Common multilingual keywords for lightweight intent classification
_WEATHER_KEYWORDS = (
    "weather", "temperature", "temp", "rain", "rainfall", "forecast", "humidity",
    "wind", "storm", "cyclone", "cloud", "monsoon", "climate", "mausam", "havaman", "varsad",
    "હવામાન", "વરસાદ", "તાપમાન", "આગાહી", "વાવાઝોડું", "ભેજ", "પવન",
    "मौसम", "बारिश", "वर्षा", "तापमान", "आर्द्रता", "हवा", "तूफान", "पूर्वानुमान",
    "हवामान", "पाऊस", "ਮੌਸਮ", "ਮੀਂਹ", "আবহাওয়া", "বৃষ্টি", "వాతావరణం", "వర్షం",
    "வானிலை", "மழை", "ಹವಾಮಾನ", "ಮಳೆ", "കാലാവസ്ഥ", "മഴ", "ପାଣିପାଗ", "ବର୍ଷା",
)

_MANDI_KEYWORDS = (
    "mandi", "apmc", "market price", "market rate", "crop price", "crop rate",
    "commodity price", "bhav", "bajar bhav", "bazaar bhav", "auction", "quintal",
    "price of", "rate of", "today's rate", "today rate", "selling price",
    "ભાવ", "બજાર ભાવ", "મંડી", "મંડિ", "કપાસનો ભાવ", "મગફળીનો ભાવ", "ઘઉંનો ભાવ",
    "ડુંગળીનો ભાવ", "જીરુંનો ભાવ",
    "भाव", "मंडी", "बाजार भाव", "दाम", "रेट",
    "बाजारभाव", "मंडी भाव", "ਮੰਡੀ", "ਭਾਅ", "বাজার দর", "মান্ডি",
    "మండి", "ధర", "மண்டி", "விலை", "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ", "വിപണി വില", "ମଣ୍ଡି ଦର",
)

_SCHEME_KEYWORDS = (
    "scheme", "yojana", "yojna", "subsidy", "sahay", "loan", "grant", "insurance",
    "pm-kisan", "pmkisan", "kcc", "pmfby", "pm-kusum", "kusum", "smam", "ikhedut",
    "i-khedut", "mahadbt", "e-nam", "enam", "tractor", "solar pump", "drip",
    "eligible", "eligibility", "apply", "document", "benefits", "assistance",
    "યોજના", "સબસિડી", "સહાય", "સ્કીમ", "વીમો", "લોન", "ટ્રેક્ટર", "સોલર", "અરજી",
    "योजना", "सब्सिडी", "सहायता", "बीमा", "कर्ज", "ऋण", "ट्रैक्टर", "सोलर", "आवेदन",
    "अनुदान", "पीएम किसान", "सन्मान निधी",
)

_GREETING_WORDS = {
    "hi", "hello", "hey", "hii", "hiii", "namaste", "namaskar", "good morning",
    "good afternoon", "good evening", "kem cho", "kaise ho", "how are you",
    "thanks", "thank you", "ok", "okay", "bye", "help",
    "નમસ્તે", "નમસ્કાર", "હેલો", "હાય", "કેમ છો", "આભાર",
    "नमस्ते", "नमस्कार", "हेलो", "हाय", "धन्यवाद", "राम राम", "जय श्री राम",
}

_INDIC_CITY_ALIASES: Dict[str, str] = {
    "ભાવનગર": "Bhavnagar", "भावनगर": "Bhavnagar",
    "રાજકોટ": "Rajkot", "राजकोट": "Rajkot",
    "સુરત": "Surat", "सूरत": "Surat",
    "અમદાવાદ": "Ahmedabad", "अहमदाबाद": "Ahmedabad",
    "વડોદરા": "Vadodara", "वडोदरा": "Vadodara",
    "જૂનાગઢ": "Junagadh", "जूनागढ़": "Junagadh",
    "અમરેલી": "Amreli", "अमरेली": "Amreli",
    "જામનગર": "Jamnagar", "जामनगर": "Jamnagar",
    "મહેસાણા": "Mehsana", "मेहसाणा": "Mehsana",
    "આણંદ": "Anand", "आणंद": "Anand",
    "કચ્છ": "Kutch", "कच्छ": "Kutch",
    "પાટણ": "Patan", "पाटन": "Patan",
    "પોરબંદર": "Porbandar", "पोरबंदर": "Porbandar",
    "ભરૂચ": "Bharuch", "भरूच": "Bharuch",
    "વલસાડ": "Valsad", "वलसाड": "Valsad",
    "નવસારી": "Navsari", "नवसारी": "Navsari",
    "મોરબી": "Morbi", "मोरबी": "Morbi",
    "બોટાદ": "Botad", "बोटाद": "Botad",
    "ગાંધીનગર": "Gandhinagar", "गांधीनगर": "Gandhinagar",
    "બનાસકાંઠા": "Banaskantha", "સાબરકાંઠા": "Sabarkantha",
    "સુરેન્દ્રનગર": "Surendranagar", "દાહોદ": "Dahod",
    "ખેડા": "Kheda", "તાપી": "Tapi", "ગોંડલ": "Gondal", "ઊંઝા": "Unjha",
    "पुणे": "Pune", "नाशिक": "Nashik", "नागपूर": "Nagpur", "जयपुर": "Jaipur",
    "लखनऊ": "Lucknow", "इंदौर": "Indore", "भोपाल": "Bhopal",
}

_CROP_FILTER_TERMS: Dict[str, Tuple[str, ...]] = {
    "cotton": ("cotton", "kapas", "કપાસ", "कपास"),
    "groundnut": ("groundnut", "peanut", "magfali", "મગફળી", "मूंगफली"),
    "onion": ("onion", "dungri", "pyaj", "ડુંગળી", "प्याज"),
    "wheat": ("wheat", "gehu", "ghau", "ઘઉં", "गेहूं"),
    "cumin": ("cumin", "jeera", "jiru", "જીરું", "जीरा"),
    "soybean": ("soybean", "soyabean", "સોયાબીન", "सोयाबीन"),
    "chana": ("chana", "gram", "ચણા", "चना"),
    "potato": ("potato", "bataka", "aloo", "બટાકા", "બટાટા", "आलू"),
    "tomato": ("tomato", "tameta", "ટામેટા", "टमाटर"),
    "garlic": ("garlic", "lasan", "લસણ", "लहसुन"),
    "mustard": ("mustard", "sarson", "raydo", "રાયડો", "सरसों"),
}


def _has_keyword(text: str, keywords: Tuple[str, ...]) -> bool:
    for kw in keywords:
        if kw.isascii():
            if re.search(rf"\b{re.escape(kw)}\b", text):
                return True
        elif kw in text:
            return True
    return False


def classify_query_intent(question: str) -> List[str]:
    """
    Classifies a farmer's query into one or more intents:
    'greeting', 'weather', 'mandi', and/or 'scheme'.
    """
    q_lower = (question or "").strip().lower()
    if not q_lower:
        return ["greeting"]

    # Avoid false mandi match when city name "ભાવનગર" (Bhavnagar) contains "ભાવ" (price)
    q_for_mandi = q_lower.replace("ભાવનગર", "")

    intents: List[str] = []
    if _has_keyword(q_lower, _WEATHER_KEYWORDS):
        intents.append("weather")
    if _has_keyword(q_for_mandi, _MANDI_KEYWORDS):
        intents.append("mandi")
    if _has_keyword(q_lower, _SCHEME_KEYWORDS):
        intents.append("scheme")

    if intents:
        return intents

    # Short greetings without any domain keywords should NOT trigger scheme RAG
    cleaned = re.sub(r"[^\w\s\u0900-\u0DFF]", "", q_lower).strip()
    if cleaned in _GREETING_WORDS or (len(cleaned.split()) <= 3 and any(g in cleaned for g in _GREETING_WORDS)):
        return ["greeting"]

    # Default fallback for other farming/scheme questions
    return ["scheme"]


def _extract_district_from_query(question: str, fallback_district: Optional[str] = None) -> str:
    """Finds a city/district mentioned in the query (English, Gujarati, or Hindi)."""
    q_lower = (question or "").lower()

    for alias, city in _INDIC_CITY_ALIASES.items():
        if alias in q_lower:
            return city

    try:
        from backend.services.indian_cities import INDIAN_STATE_CITIES

        for cities in INDIAN_STATE_CITIES.values():
            for raw_city in cities:
                base_city = raw_city.split("(")[0].strip()
                if len(base_city) >= 4 and re.search(rf"\b{re.escape(base_city.lower())}\b", q_lower):
                    return base_city
    except Exception:
        pass

    return (fallback_district or "Rajkot").strip() or "Rajkot"


def _format_greeting_reply(language: str) -> str:
    replies = {
        "Gujarati": (
            "નમસ્તે ખેડૂત મિત્ર! હું **Setu AI** છું.\n\n"
            "હું તમને નીચેની બાબતોમાં મદદ કરી શકું છું:\n"
            "- **સરકારી યોજનાઓ અને સબસિડી** (PM-KISAN, KCC, PMFBY, ટ્રેક્ટર, સોલર પંપ)\n"
            "- **લાઇવ APMC મંડીના ભાવ** (દા.ત. *રાજકોટ કપાસના ભાવ શું છે?*)\n"
            "- **તાજું હવામાન અને PMFBY ચેતવણી** (દા.ત. *ભાવનગરમાં આજે હવામાન કેવું છે?*)\n\n"
            "તમે શું જાણવા માંગો છો?"
        ),
        "Hindi": (
            "नमस्ते किसान भाई! मैं **Setu AI** हूं।\n\n"
            "मैं आपकी इन चीजों में मदद कर सकता हूं:\n"
            "- **सरकारी योजनाएं और सब्सिडी** (PM-KISAN, KCC, PMFBY, ट्रैक्टर, सोलर पंप)\n"
            "- **ताजा APMC मंडी भाव** (जैसे *राजकोट में कपास का भाव क्या है?*)\n"
            "- **आज का मौसम और PMFBY अलर्ट** (जैसे *भावनगर का मौसम कैसा है?*)\n\n"
            "आज मैं आपकी क्या मदद करूं?"
        ),
    }
    return replies.get(
        language,
        (
            "Hello farmer friend! I am **Setu AI**.\n\n"
            "I can help you with:\n"
            "- **Government schemes & subsidies** (PM-KISAN, KCC, PMFBY, tractor, solar pump)\n"
            "- **Live APMC mandi prices** (e.g. *What are Rajkot cotton mandi prices today?*)\n"
            "- **Live weather & PMFBY alerts** (e.g. *What is the weather in Bhavnagar today?*)\n\n"
            "How can I help you today?"
        ),
    )


def _format_weather_reply(data: Dict[str, Any], language: str) -> str:
    if data.get("status") != "ok":
        if language == "Gujarati":
            return "માફ કરશો, અત્યારે લાઇવ હવામાન ડેટા ઉપલબ્ધ નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયત્ન કરો અથવા નજીકના KVK / 1800-180-1551 પર સંપર્ક કરો."
        if language == "Hindi":
            return "क्षमा करें, अभी लाइव मौसम डेटा उपलब्ध नहीं है। कृपया थोड़ी देर बाद पुनः प्रयास करें या किसान हेल्पलाइन 1800-180-1551 पर संपर्क करें।"
        return "Sorry, real-time weather data is unavailable right now. Please try again shortly or call Kisan Helpline 1800-180-1551."

    district = data.get("district", "Your area")
    is_live = bool(data.get("is_live_sensor"))
    source_note_en = f"Live ({data.get('source') or 'Open-Meteo'})" if is_live else "Real-time sensor unavailable — showing seasonal reference advisory"
    source_note_gu = f"લાઇવ ({data.get('source') or 'Open-Meteo'})" if is_live else "લાઇવ સેન્સર હાલ ઉપલબ્ધ નથી — મોસમી સંદર્ભ માહિતી બતાવેલ છે"
    source_note_hi = f"लाइव ({data.get('source') or 'Open-Meteo'})" if is_live else "लाइव सेंसर अभी उपलब्ध नहीं है — मौसमी संदर्भ जानकारी दिखाई जा रही है"

    if language == "Gujarati":
        lines = [
            f"🌤️ **{district} નું હવામાન:**",
            f"- **તાપમાન:** {data.get('temp_c')}°C",
            f"- **સ્થિતિ:** {data.get('condition')}",
            f"- **વરસાદની શક્યતા:** {data.get('rain_probability_pct')}%",
            f"- **ભેજ:** {data.get('humidity_pct')}% | **પવન:** {data.get('wind_kmh')} km/h",
            f"- **ડેટા સ્ત્રોત:** {source_note_gu}",
        ]
        if data.get("pmfby_advisory_gu"):
            lines.append(f"\n📌 **સલાહ:** {data['pmfby_advisory_gu']}")
        return "\n".join(lines)

    if language == "Hindi":
        lines = [
            f"🌤️ **{district} का मौसम:**",
            f"- **तापमान:** {data.get('temp_c')}°C",
            f"- **स्थिति:** {data.get('condition')}",
            f"- **बारिश की संभावना:** {data.get('rain_probability_pct')}%",
            f"- **नमी:** {data.get('humidity_pct')}% | **हवा:** {data.get('wind_kmh')} km/h",
            f"- **डेटा स्रोत:** {source_note_hi}",
        ]
        if data.get("pmfby_advisory_hi"):
            lines.append(f"\n📌 **सलाह:** {data['pmfby_advisory_hi']}")
        return "\n".join(lines)

    lines = [
        f"🌤️ **Weather in {district}:**",
        f"- **Temperature:** {data.get('temp_c')}°C",
        f"- **Condition:** {data.get('condition')}",
        f"- **Rain Probability:** {data.get('rain_probability_pct')}%",
        f"- **Humidity:** {data.get('humidity_pct')}% | **Wind:** {data.get('wind_kmh')} km/h",
        f"- **Source:** {source_note_en}",
    ]
    if data.get("pmfby_advisory_en"):
        lines.append(f"\n📌 **Advisory:** {data['pmfby_advisory_en']}")
    return "\n".join(lines)


def _format_mandi_reply(data: Dict[str, Any], language: str, question: str = "") -> str:
    commodities = data.get("commodities") or []
    if data.get("status") != "ok" or not commodities:
        if language == "Gujarati":
            return "માફ કરશો, અત્યારે લાઇવ મંડી ભાવ ઉપલબ્ધ નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયત્ન કરો અથવા તમારા નજીકના APMC યાર્ડમાં તપાસ કરો."
        if language == "Hindi":
            return "क्षमा करें, अभी लाइव मंडी भाव उपलब्ध नहीं हैं। कृपया थोड़ी देर बाद पुनः प्रयास करें या नजदीकी APMC मंडी से जांचें।"
        return "Sorry, real-time mandi price data is unavailable right now. Please try again shortly or check your nearest APMC yard."

    # Filter to requested crop(s) if mentioned in the question
    q_lower = (question or "").lower()
    matched = []
    for crop_key, aliases in _CROP_FILTER_TERMS.items():
        if any(a in q_lower for a in aliases):
            for item in commodities:
                hay = f"{item.get('crop', '')} {item.get('crop_gu', '')} {item.get('crop_hi', '')}".lower()
                if crop_key in hay or any(a in hay for a in aliases):
                    if item not in matched:
                        matched.append(item)

    shown = matched[:6] if matched else commodities[:6]
    apmc = data.get("apmc_name") or data.get("district") or "APMC"
    is_live = bool(data.get("is_live_feed"))

    if language == "Gujarati":
        note = "લાઇવ AGMARKNET ફીડ" if is_live else "લાઇવ હરાજી ફીડ હાલ ઉપલબ્ધ નથી — APMC બેન્ચમાર્ક સંદર્ભ ભાવ બતાવેલ છે"
        lines = [f"📊 **{apmc} મંડી ભાવ** ({data.get('arrival_date', 'આજે')}):"]
        for c in shown:
            name = c.get("crop_gu") or c.get("crop")
            lines.append(f"- **{name}:** ₹{c.get('min_price_20kg')}–₹{c.get('max_price_20kg')} / 20 kg (₹{c.get('price_per_quintal')} / ક્વિન્ટલ)")
        lines.append(f"\nℹ️ *ડેટા સ્ત્રોત: {note}*")
        return "\n".join(lines)

    if language == "Hindi":
        note = "लाइव AGMARKNET फीड" if is_live else "लाइव नीलामी फीड अभी उपलब्ध नहीं है — APMC बेंचमार्क संदर्भ भाव दिखाए गए हैं"
        lines = [f"📊 **{apmc} मंडी भाव** ({data.get('arrival_date', 'आज')}):"]
        for c in shown:
            name = c.get("crop_hi") or c.get("crop")
            lines.append(f"- **{name}:** ₹{c.get('min_price_20kg')}–₹{c.get('max_price_20kg')} / 20 kg (₹{c.get('price_per_quintal')} / क्विंटल)")
        lines.append(f"\nℹ️ *डेटा स्रोत: {note}*")
        return "\n".join(lines)

    note = "Live AGMARKNET feed" if is_live else "Live auction feed unavailable right now — showing APMC benchmark reference rates"
    lines = [f"📊 **{apmc} Mandi Prices** ({data.get('arrival_date', 'Today')}):"]
    for c in shown:
        lines.append(f"- **{c.get('crop')}:** ₹{c.get('min_price_20kg')}–₹{c.get('max_price_20kg')} / 20 kg (₹{c.get('price_per_quintal')} / quintal)")
    lines.append(f"\nℹ️ *Source: {note}*")
    return "\n".join(lines)


def _answer_with_gemini_tools(
    question: str,
    language: str,
    k: int = 3,
    user_state: Optional[str] = None,
    user_district: Optional[str] = None,
    intents: Optional[List[str]] = None,
) -> Optional[Dict[str, Any]]:
    """
    Runs Gemini 2.0 Flash with automatic tool calling (function calling).
    Gemini decides whether to answer directly (e.g. greetings), call one tool,
    or call multiple tools in parallel (schemes, mandi prices, weather).
    Returns None when offline, testing, or if the API call fails so the caller
    can cleanly fall back to intent-based routing.
    """
    if _is_testing_mode():
        return None

    api_key = os.environ.get("GOOGLE_API_KEY") or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None

    from backend.ai_tools import (
        get_mandi_prices as _get_mandi_prices,
        get_weather_update as _get_weather_update,
        search_government_schemes as _search_government_schemes,
    )

    used_schemes: List[Dict[str, Any]] = []
    tools_called: List[str] = []
    default_state = (user_state or "").strip()
    default_district = (user_district or "Rajkot").strip() or "Rajkot"

    def search_government_schemes(query: str, state: str = "", limit: int = 3) -> Dict[str, Any]:
        """Search the 929+ Indian government agricultural schemes via FAISS vector search.
        Call ONLY when the user asks about subsidies, schemes, PM-KISAN, KCC, tractors, solar pumps, eligibility, or documents.
        Do NOT call for greetings, weather, or mandi price questions.
        """
        tools_called.append("search_government_schemes")
        result = _search_government_schemes(
            query=query,
            state=state or default_state,
            limit=limit or k,
        )
        for item in result.get("schemes", []):
            used_schemes.append(item)
        return result

    def get_mandi_prices(district: str = "") -> Dict[str, Any]:
        """Fetch live or latest APMC Mandi crop prices for a district or city.
        Call when the user asks about crop rates, mandi bhav, or APMC auction prices.
        """
        tools_called.append("get_mandi_prices")
        return _get_mandi_prices(district=district or default_district)

    def get_weather_update(district: str = "") -> Dict[str, Any]:
        """Fetch current weather conditions and PMFBY crop insurance weather advisory.
        Call when the user asks about weather, temperature, rain, humidity, wind, or storm alerts.
        """
        tools_called.append("get_weather_update")
        return _get_weather_update(district=district or default_district)

    location_parts = [p for p in (user_district, user_state) if p]
    location_hint = f"\nFARMER LOCATION: {', '.join(location_parts)}" if location_parts else ""
    intent_hint = f"\nDETECTED INTENT: {', '.join(intents)}" if intents else ""

    tool_system_instruction = (
        SYSTEM_PROMPT
        + "\n\nTOOL USAGE RULES:"
        + "\n- Base factual answers strictly on the tool outputs returned during this turn (schemes, mandi prices, or weather data)."
        + "\n- Answer greetings and casual small talk directly without calling any tool."
        + "\n- Do NOT call `search_government_schemes` for pure weather, mandi price, or greeting queries."
        + "\n- Call `search_government_schemes` ONLY for scheme, subsidy, loan, eligibility, or document questions."
        + "\n- Call `get_mandi_prices` for mandi rates / crop price questions."
        + "\n- Call `get_weather_update` for weather, rain, temperature, or PMFBY weather alert questions."
        + "\n- You may call multiple tools in parallel if the farmer asks about more than one topic."
        + "\n- If any tool returns status='error' or non-live fallback data, state that clearly and honestly."
        + f"\n- Respond strictly in {language} language."
        + location_hint
        + intent_hint
    )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key, http_options={"timeout": 15000})
        config = types.GenerateContentConfig(
            system_instruction=tool_system_instruction,
            temperature=0.2,
            tools=[search_government_schemes, get_mandi_prices, get_weather_update],
            automatic_function_calling=types.AutomaticFunctionCallingConfig(
                disable=False,
                maximum_remote_calls=5,
            ),
        )
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=question,
            config=config,
        )
        print(f"[Setu AI Tools] Used {len(tools_called)} tool(s): {tools_called}")
        answer_text = (getattr(response, "text", None) or "").strip()
        if not answer_text:
            return None

        # Deduplicate any schemes returned by tool calls to keep AskResponse clean
        unique_schemes: List[Dict[str, Any]] = []
        seen_names = set()
        for s in used_schemes:
            name = s.get("scheme_name")
            if name and name in seen_names:
                continue
            if name:
                seen_names.add(name)
            unique_schemes.append({
                "scheme_name": name,
                "department": s.get("department"),
                "state": s.get("state"),
                "application_link": s.get("application_link"),
            })

        return {
            "question": question,
            "answer": answer_text,
            "language": language,
            "primary_scheme": unique_schemes[0]["scheme_name"] if unique_schemes else None,
            "retrieved_schemes": unique_schemes,
            "source_chunks": used_schemes,
        }
    except Exception as e:
        print(f"[Setu AI RAG] Gemini tool calling fallback triggered: {e}")
        return None


def answer_question(
    question: str,
    k: int = 3,
    language_override: Optional[str] = None,
    user_state: Optional[str] = None,
    user_district: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Main assistant pipeline (100% compatible with AskResponse):
    1. Detects question language across 11 Indian languages + English.
    2. Classifies intent ('greeting', 'weather', 'mandi', 'scheme').
    3. Tries Gemini 2.0 Flash with automatic tool calling (schemes, mandi prices, weather).
    4. If offline / testing / API unavailable, routes by intent so weather/mandi/greetings
       are NEVER forced into a government scheme response (like e-NAM).
    """
    from backend.ai_tools import get_mandi_prices, get_weather_update
    from backend.retriever import retrieve_relevant_chunks, detect_target_state

    language = normalize_language(language_override) if language_override else detect_language(question)
    resolved_state = detect_target_state(question, fallback_state=user_state)
    resolved_district = _extract_district_from_query(question, fallback_district=user_district)
    intents = classify_query_intent(question)

    # Primary path: Gemini Tool Calling (dynamic single, parallel, or zero-tool answers)
    tool_result = _answer_with_gemini_tools(
        question=question,
        language=language,
        k=k,
        user_state=resolved_state,
        user_district=resolved_district,
        intents=intents,
    )
    if tool_result is not None:
        return tool_result

    # Fallback path 1: Pure greeting (never search schemes)
    if intents == ["greeting"]:
        return {
            "question": question,
            "answer": _format_greeting_reply(language),
            "language": language,
            "primary_scheme": None,
            "retrieved_schemes": [],
            "source_chunks": [],
        }

    # Fallback path 2: Collect live weather / mandi responses if requested
    live_sections: List[str] = []
    if "weather" in intents:
        weather_data = get_weather_update(district=resolved_district)
        live_sections.append(_format_weather_reply(weather_data, language))
    if "mandi" in intents:
        mandi_data = get_mandi_prices(district=resolved_district)
        live_sections.append(_format_mandi_reply(mandi_data, language, question=question))

    # If the query is ONLY weather and/or mandi, return immediately without forcing any scheme
    if "scheme" not in intents and live_sections:
        return {
            "question": question,
            "answer": "\n\n".join(live_sections),
            "language": language,
            "primary_scheme": None,
            "retrieved_schemes": [],
            "source_chunks": [],
        }

    # Fallback path 3: Government scheme RAG (+ append weather/mandi if mixed query)
    docs = retrieve_relevant_chunks(question, k=k, user_state=resolved_state)
    
    if not docs:
        fallback_msg = _offline_answer_generator(question, [], language)
        if live_sections:
            fallback_msg = "\n\n".join(live_sections + [fallback_msg])
        return {
            "question": question,
            "answer": fallback_msg,
            "language": language,
            "primary_scheme": None,
            "retrieved_schemes": [],
            "source_chunks": []
        }

    retrieved_schemes = [
        {
            "scheme_name": d.metadata.get("scheme_name"),
            "department": d.metadata.get("department"),
            "state": d.metadata.get("state"),
            "application_link": d.metadata.get("application_link"),
        }
        for d in docs
    ]

    location_note = ""
    if resolved_state or user_district:
        loc_parts = [p for p in (user_district, resolved_state) if p]
        location_note = f"\nFARMER LOCATION: {', '.join(loc_parts)}"

    answer_text: Optional[str] = None
    context_str = _format_context_from_docs(docs)
    llm = get_gemini_llm()
    if llm is not None:
        try:
            from langchain_core.prompts import ChatPromptTemplate
            prompt = ChatPromptTemplate.from_messages([
                ("system", SYSTEM_PROMPT + f"\nRespond strictly in {language} language."),
                ("user", USER_PROMPT_TEMPLATE + location_note)
            ])
            chain = prompt | llm
            response = chain.invoke({
                "context": context_str,
                "question": question
            })
            answer_text = str(response.content or "").strip() or None
        except Exception as e:
            print(f"[Setu AI RAG] LangChain Gemini fallback triggered: {e}")

    if not answer_text:
        direct_prompt = (
            f"{SYSTEM_PROMPT}\nRespond strictly in {language} language.\n\n"
            + USER_PROMPT_TEMPLATE.format(context=context_str, question=question)
            + location_note
        )
        answer_text = _generate_with_google_genai(direct_prompt)

    if not answer_text:
        answer_text = _offline_answer_generator(question, docs, language)

    if live_sections:
        answer_text = "\n\n".join(live_sections + [answer_text])

    return {
        "question": question,
        "answer": answer_text,
        "language": language,
        "primary_scheme": docs[0].metadata.get("scheme_name"),
        "retrieved_schemes": retrieved_schemes,
        "source_chunks": docs
    }


if __name__ == "__main__":
    test_queries = [
        "How much financial support is given under PM-KISAN?",
        "મને ટ્રેક્ટર ખરીદવા માટે કઈ યોજનામાં સબસિડી મળશે?",
        "सोलर पंप लगाने के लिए सरकारी योजना कौन सी है?"
    ]
    for q in test_queries:
        print("\n" + "=" * 60)
        print(f"QUERY: {q}")
        res = answer_question(q, k=2)
        print(f"DETECTED LANGUAGE: {res['language']}")
        print(f"MATCHED SCHEME: {res['primary_scheme']}")
        print(f"ANSWER:\n{res['answer']}")
