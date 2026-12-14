"""
backend/retriever.py - Multilingual hybrid retrieval service for Setu AI.
Combines cross-lingual concept/state detection across all 11 Indian languages,
cached lexical search over scheme_chunks.json, and FAISS semantic similarity
with strict regional priority so farmers never get another state's scheme by mistake.
"""

import os
import sys
import json
import re
import warnings
from typing import List, Dict, Any, Optional, Tuple
from langchain_core.documents import Document

warnings.filterwarnings("ignore", category=DeprecationWarning, module="langchain_community")
from langchain_community.vectorstores import FAISS

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.embeddings import COMMON_STOPWORDS
from backend.vector_store import get_or_create_vector_store, DEFAULT_INDEX_DIR

_CACHED_VECTOR_STORE: Optional[FAISS] = None
_CACHED_CHUNKS: Optional[List[Dict[str, Any]]] = None


# Canonical State/Region & Major District aliases across English + Indic scripts
_STATE_ALIASES: Dict[str, Tuple[str, ...]] = {
    "Gujarat": (
        "gujarat", "ગુજરાત", "गुजरात", "ikhedut", "i-khedut", "આઈ ખેડૂત", "ખેડૂત પોર્ટલ",
        "bhavnagar", "ભાવનગર", "બાવનગર", "ભાवनगर", "rajkot", "રાજકોટ", "surat", "સુરત",
        "ahmedabad", "અમદાવાદ", "vadodara", "વડોદરા", "amreli", "અમરેલી", "junagadh", "જૂનાગઢ",
        "mehsana", "મહેસાણા", "anand", "આણંદ", "dahod", "દાહોદ", "jamnagar", "જામનગર",
        "kutch", "કચ્છ", "patan", "પાટણ", "porbandar", "પોરબંદર", "bharuch", "ભરૂચ",
        "valsad", "વલસાડ", "navsari", "નવસારી", "morbi", "મોરબી", "botad", "બોટાદ",
        "gandhinagar", "ગાંધીનગર", "banaskantha", "બનાસકાંઠા", "sabarkantha", "સાબરકાંઠા",
        "surendranagar", "સુરેન્દ્રનગર", "gir somnath", "સોમનાથ", "unjha", "ઊંઝા",
        "kheda", "ખેડા", "tapi", "તાપી", "dang", "ડાંગ", "narmada", "નર્મદા",
        "aravalli", "અરવલ્લી", "mahisagar", "મહીસાગર", "panchmahal", "પંચમહાલ",
        "chhota udaipur", "છોટા ઉદેપુર", "dwarka", "દ્વારકા", "veraval", "વેરાવળ", "gondal", "ગોંડલ",
    ),
    "Maharashtra": (
        "maharashtra", "महाराष्ट्र", "મહારાષ્ટ્ર", "mahadbt", "pune", "पुणे", "nashik", "नाशिक",
        "nagpur", "नागपूर", "kolhapur", "कोल्हापूर", "satara", "सातारा", "sangli", "सांगली",
        "solapur", "सोलापूर", "ahmednagar", "अहमदनगर", "jalgaon", "जळगाव", "amravati", "अमरावती",
    ),
    "Punjab": (
        "punjab", "ਪੰਜਾਬ", "पंजाब", "પંજાਬ", "ludhiana", "ਲੁਧਿਆਣਾ", "amritsar", "ਅੰਮ੍ਰਿਤਸਰ",
        "patiala", "ਪਟਿਆਲਾ", "bathinda", "ਬਠਿੰਡਾ", "jalandhar", "ਜਲੰਧਰ",
    ),
    "Rajasthan": (
        "rajasthan", "राजस्थान", "રાજસ્થાન", "jaipur", "जयपुर", "jodhpur", "जोधपुर",
        "udaipur", "उदयपुर", "kota", "कोटा", "bikaner", "बीकानेर", "ajmer", "अजमेर",
    ),
    "Madhya Pradesh": (
        "madhya pradesh", "मध्य प्रदेश", "મધ્ય પ્રદેશ", "bhopal", "भोपाल", "indore", "इंदौर",
        "ujjain", "उज्जैन", "jabalpur", "जबलपुर", "sehore", "सीहोर",
    ),
    "Uttar Pradesh": (
        "uttar pradesh", "उत्तर प्रदेश", "ઉત્તર પ્રદેશ", "lucknow", "लखनऊ", "varanasi", "वाराणसी",
        "kanpur", "कानपुर", "agra", "आगरा", "meerut", "मेरठ", "prayagraj", "प्रयागराज",
    ),
    "Haryana": (
        "haryana", "हरियाणा", "હરિયાણા", "karnal", "करनाल", "hisar", "हिसार", "rohtak", "ambala",
    ),
    "Karnataka": ("karnataka", "ಕರ್ನಾಟಕ", "कर्नाटक", "bengaluru", "ಬೆಂಗಳೂರು", "mysuru", "belagavi", "hubballi"),
    "Tamil Nadu": ("tamil nadu", "தமிழ்நாடு", "तमिलनाडु", "chennai", "சென்னை", "coimbatore", "madurai"),
    "Andhra Pradesh": ("andhra pradesh", "ఆంధ్రప్రదేశ్", "आंध्र प्रदेश", "vijayawada", "visakhapatnam", "guntur"),
    "Telangana": ("telangana", "తెలంగాణ", "तेलंगाना", "hyderabad", "హైదరాబాద్", "warangal"),
    "Kerala": ("kerala", "കേരളം", "केरल", "kochi", "thrissur", "thiruvananthapuram"),
    "West Bengal": ("west bengal", "পশ্চিমবঙ্গ", "पश्चिम बंगाल", "kolkata", "কলকাতা", "bardhaman"),
    "Odisha": ("odisha", "ଓଡ଼ିଶା", "ओडिशा", "bhubaneswar", "ଭୁବନେଶ୍ୱର", "cuttack"),
    "Bihar": ("bihar", "बिहार", "patna", "पटना", "muzaffarpur"),
    "Assam": ("assam", "असम", "অসম", "guwahati"),
    "Jharkhand": ("jharkhand", "झारखंड", "ranchi"),
    "Chhattisgarh": ("chhattisgarh", "छत्तीसगढ़", "raipur"),
    "Uttarakhand": ("uttarakhand", "उत्तराखंड", "dehradun"),
    "Himachal Pradesh": ("himachal pradesh", "हिमाचल", "shimla"),
    "Jammu & Kashmir": ("jammu", "kashmir", "srinagar"),
    "Goa": ("goa", "गोवा", "panaji"),
    "Mizoram": ("mizoram", "मिजोरम", "aizawl"),
    "Nagaland": ("nagaland", "नागालैंड", "kohima"),
    "Sikkim": ("sikkim", "सिक्किम", "gangtok"),
    "Manipur": ("manipur", "मणिपुर", "imphal"),
    "Tripura": ("tripura", "त्रिपुरा", "agartala"),
    "Meghalaya": ("meghalaya", "मेघालय", "shillong"),
    "Arunachal Pradesh": ("arunachal", "अरुणाचल", "itanagar"),
    "Delhi": ("delhi", "दिल्ली"),
}

# Cross-lingual agricultural topic triggers -> canonical English retrieval concepts
_TOPIC_EXPANSIONS: List[Tuple[Tuple[str, ...], Tuple[str, ...]]] = [
    (
        (
            "tractor", "ટ્રેક્ટર", "ટ્રેકટર", "ट्रैक्टर", "ट्रॅक्टर", "ਟਰੈਕਟਰ", "ট্রাক্টর",
            "ట్రాక్టర్", "டிராக்டர்", "ಟ್ರ್ಯಾಕ್ಟರ್", "ട്രാക്ടർ", "ଟ୍ରାକ୍ଟର",
            "mechanization", "machinery", "rotavator", "power tiller", "ઓજાર", "સાધન", "औजार", "कृषि यंत्र",
        ),
        ("tractor", "mechanization", "smam", "machinery"),
    ),
    (
        (
            "pm kisan", "pm-kisan", "samman", "nidhi", "પીએમ કિસાન", "કિસાન સન્માન",
            "पीएम किसान", "किसान सम्मान", "6000", "૬૦૦૦",
        ),
        ("pm-kisan", "samman", "nidhi"),
    ),
    (
        (
            "solar", "kusum", "pump", "સોલાર", "સૌર", "પંપ", "સૌર ઉર્જા",
            "सोलर", "सौर", "पंप", "कुसुम", "सोलर पंप", "ਸੋਲਰ", "சோலார்", "సోలార్", "ಸೋಲಾರ್",
        ),
        ("solar", "pump", "pm-kusum"),
    ),
    (
        (
            "bima", "fasal", "pmfby", "insurance", "વીમો", "વીમા", "ફસલ", "પાક વીમો",
            "बीमा", "फसल बीमा", "पीक विमा", "ਬੀਮਾ", "বিমা", "బీమా", "காப்பீடு", "ವಿಮೆ",
        ),
        ("pmfby", "fasal", "bima", "insurance"),
    ),
    (
        (
            "kcc", "credit card", "loan", "interest", "કેસીસી", "ક્રેડિટ", "લોન", "ધિરાણ",
            "વ્યાજ", "केसीसी", "क्रेडिट कार्ड", "कर्ज", "ऋण", "ब्याज", "ਕ੍ਰੈਡિટ", "ਕਰਜ਼ਾ",
        ),
        ("kisan", "credit", "card", "kcc", "loan"),
    ),
    (
        (
            "drip", "sprinkler", "irrigation", "pipeline", "pmksy", "ggrc",
            "ટપક", "ફુવારા", "સિંચાઈ", "ડ્રીપ", "પાઈપલાઈન", "ड्रिप", "सिंचाई", "ठिबक", "तुषार", "पाइपलाइन",
        ),
        ("drip", "micro-irrigation", "pmksy", "sprinkler", "irrigation"),
    ),
    (
        (
            "fencing", "wire", "tarbandi", "barbed", "વાડ", "કાંટાળી", "તાર", "ઝાટકા",
            "तारबंदी", "बाड़", "कंटीले तार",
        ),
        ("fencing", "barbed", "wire", "tarbandi"),
    ),
    (
        (
            "dairy", "cow", "cattle", "buffalo", "animal", "livestock", "pashupalan",
            "ગાય", "દેશી ગાય", "ભેંસ", "પશુ", "પશુપાલન", "ડેરી", "દૂધ",
            "गाय", "भैंस", "पशुपालन", "डेयरी", "दुग्ध", "पशु",
        ),
        ("dairy", "cattle", "livestock", "cow"),
    ),
    (
        (
            "soil", "fertilizer", "urea", "organic", "pkvy", "shc",
            "જમીન", "માટી", "સોઈલ", "ખાતર", "યુરિયા", "સેન્દ્રિય", "પ્રાકૃતિક",
            "मृदा", "मिट्टी", "खाद", "उर्वरक", "जैविक",
        ),
        ("soil", "health", "fertilizer", "organic", "pkvy"),
    ),
    (
        (
            "drone", "ડ્રોન", "ड्रोन", "seed", "બિયારણ", "બીજ", "बीज", "godown", "ગોડાઉન", "भंडारण",
            "polyhouse", "ગ્રીનહાઉસ", "greenhouse", "horticulture", "બાગાયત", "बागवानी",
        ),
        ("drone", "seed", "horticulture", "storage", "greenhouse"),
    ),
]


def get_retriever_vector_store(index_dir: str = DEFAULT_INDEX_DIR) -> FAISS:
    """Returns a cached instance of the FAISS vector store."""
    global _CACHED_VECTOR_STORE
    if _CACHED_VECTOR_STORE is None:
        _CACHED_VECTOR_STORE = get_or_create_vector_store(index_dir=index_dir)
    return _CACHED_VECTOR_STORE


def _get_cached_chunks() -> List[Dict[str, Any]]:
    """Loads and caches scheme_chunks.json in memory so disk I/O runs only once per container."""
    global _CACHED_CHUNKS
    if _CACHED_CHUNKS is not None:
        return _CACHED_CHUNKS

    chunks_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "data", "scheme_chunks.json"))
    if not os.path.exists(chunks_path):
        _CACHED_CHUNKS = []
        return _CACHED_CHUNKS

    try:
        with open(chunks_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            _CACHED_CHUNKS = data if isinstance(data, list) else []
    except Exception:
        _CACHED_CHUNKS = []
    return _CACHED_CHUNKS


def detect_target_state(query: str, fallback_state: Optional[str] = None) -> Optional[str]:
    """Detects an Indian state/UT mentioned in English or Indic script (including major districts)."""
    q_lower = (query or "").lower()
    for state_name, aliases in _STATE_ALIASES.items():
        for alias in aliases:
            if alias.isascii():
                if re.search(rf"\b{re.escape(alias)}\b", q_lower):
                    return state_name
            elif alias in q_lower:
                return state_name

    if fallback_state and fallback_state.strip() and fallback_state.strip().lower() != "all india":
        fb = fallback_state.strip()
        for state_name in _STATE_ALIASES:
            if state_name.lower() == fb.lower():
                return state_name
        return fb
    return None


def _expand_query_concepts(query: str) -> List[str]:
    """Maps Indic/transliterated farmer keywords to canonical English concept terms."""
    q_lower = (query or "").lower()
    expanded: List[str] = []
    for triggers, concepts in _TOPIC_EXPANSIONS:
        if any(t in q_lower for t in triggers):
            for c in concepts:
                if c not in expanded:
                    expanded.append(c)
    return expanded


def _extract_query_terms(query: str) -> List[str]:
    tokens = re.findall(r"[a-zA-Z0-9_\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0BFF\u0C00-\u0CFF\u0D00-\u0D7F-]+", (query or "").lower())
    base = [t for t in tokens if len(t) > 1 and t not in COMMON_STOPWORDS]
    concepts = _expand_query_concepts(query)
    return list(dict.fromkeys(base + concepts))


def _keyword_fallback_search(
    query: str,
    k: int = 15,
    target_state: Optional[str] = None,
) -> List[Tuple[Document, float]]:
    """Fast in-memory lexical & concept search over scheme_chunks.json."""
    raw_chunks = _get_cached_chunks()
    if not raw_chunks:
        return []

    terms = _extract_query_terms(query)
    concepts = _expand_query_concepts(query)
    search_terms = concepts if concepts else terms
    if not search_terms:
        return []

    scored: List[Tuple[float, Document]] = []
    target_lower = target_state.lower() if target_state else None

    for entry in raw_chunks:
        text = entry.get("page_content") or entry.get("text") or entry.get("content") or ""
        meta = entry.get("metadata") or {}
        name_lower = str(meta.get("scheme_name", "")).lower()
        doc_state = str(meta.get("state", "All India")).lower()
        haystack = f"{name_lower} {text}".lower()

        hits = 0.0
        for t in search_terms:
            if t in name_lower:
                hits += 4.5
            elif t in haystack:
                hits += 1.2

        if hits <= 0:
            continue

        if target_lower:
            if doc_state == target_lower or target_lower in doc_state:
                hits += 5.0
            elif "all india" in doc_state or "central" in doc_state:
                hits += 1.5
            else:
                hits -= 4.0

        scored.append((1.0 / (1.0 + max(hits, 0.01)), Document(page_content=text, metadata=meta)))

    scored.sort(key=lambda pair: pair[0])
    return [(doc, score) for score, doc in scored[:k]]


def _hybrid_retrieve(
    query: str,
    k: int = 3,
    vector_store: Optional[FAISS] = None,
    index_dir: str = DEFAULT_INDEX_DIR,
    user_state: Optional[str] = None,
) -> List[Tuple[Document, float]]:
    """
    Combines cross-lingual query expansion, FAISS vector search, lexical re-ranking,
    and strict regional state matching with per-scheme deduplication.
    """
    clean_query = (query or "").strip()
    if not clean_query:
        return []

    target_state = detect_target_state(clean_query, fallback_state=user_state)
    concepts = _expand_query_concepts(clean_query)
    faiss_query = clean_query
    if concepts or target_state:
        extra_bits = list(concepts)
        if target_state:
            extra_bits.append(target_state)
        faiss_query = f"{clean_query} {' '.join(extra_bits)}"

    candidates: Dict[Tuple[Any, str], Tuple[Document, float]] = {}
    try:
        vs = vector_store or get_retriever_vector_store(index_dir=index_dir)
        for doc, dist in vs.similarity_search_with_score(faiss_query, k=max(k * 8, 25)):
            key = (doc.metadata.get("scheme_id"), doc.page_content[:120])
            if key not in candidates:
                candidates[key] = (doc, float(dist))
    except Exception as e:
        print(f"[Setu AI Retriever] FAISS search fallback triggered: {e}")

    for doc, kw_score in _keyword_fallback_search(clean_query, k=max(k * 5, 25), target_state=target_state):
        key = (doc.metadata.get("scheme_id"), doc.page_content[:120])
        if key not in candidates:
            candidates[key] = (doc, 1.5 + float(kw_score))

    terms = _extract_query_terms(clean_query)
    q_lower = clean_query.lower()
    target_lower = target_state.lower() if target_state else None

    reranked: List[Tuple[float, float, Document]] = []
    for doc, base_dist in candidates.values():
        name_lower = str(doc.metadata.get("scheme_name", "")).lower()
        text_lower = doc.page_content.lower()
        doc_state = str(doc.metadata.get("state", "All India")).lower()

        bonus = 0.0
        for t in terms:
            if t in name_lower:
                bonus += 0.45
            elif t in text_lower:
                bonus += 0.14

        for c in concepts:
            if c in name_lower:
                bonus += 0.65
            elif c in text_lower:
                bonus += 0.20

        # Exact acronym disambiguation (e.g. PM-KISAN must beat PM-KMY)
        if ("pm kisan" in q_lower or "pm-kisan" in q_lower or "પીએમ કિસાન" in q_lower or "पीएम किसान" in q_lower) and "pm-kisan" in name_lower:
            bonus += 1.4
        if ("tractor" in concepts) and ("tractor" in name_lower or "mechanization" in name_lower):
            bonus += 0.85

        # Regional accuracy guard: boost matching State & Central schemes, penalize wrong states
        if target_lower:
            if doc_state == target_lower or target_lower in doc_state:
                bonus += 1.6
            elif "all india" in doc_state or "central" in doc_state:
                bonus += 0.55
            else:
                bonus -= 4.5

        reranked.append((base_dist - bonus, base_dist, doc))

    reranked.sort(key=lambda item: item[0])

    # Strictly filter to matching state or All India schemes when a target state is identified and matches exist
    if target_lower:
        state_filtered = [
            item for item in reranked
            if (
                target_lower == str(item[2].metadata.get("state", "All India")).lower()
                or target_lower in str(item[2].metadata.get("state", "All India")).lower()
                or "all india" in str(item[2].metadata.get("state", "All India")).lower()
                or "central" in str(item[2].metadata.get("state", "All India")).lower()
            )
        ]
        if state_filtered:
            reranked = state_filtered

    # Deduplicate by scheme_id so top-k returns k distinct schemes
    final_results: List[Tuple[Document, float]] = []
    seen_schemes: set[Any] = set()
    for _, base_dist, doc in reranked:
        sid = doc.metadata.get("scheme_id") or doc.metadata.get("scheme_name")
        if sid in seen_schemes:
            continue
        seen_schemes.add(sid)
        final_results.append((doc, base_dist))
        if len(final_results) >= k:
            break

    return final_results


def retrieve_chunks_with_scores(
    query: str,
    k: int = 3,
    vector_store: Optional[FAISS] = None,
    index_dir: str = DEFAULT_INDEX_DIR,
    user_state: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Fetches top-k relevant chunks along with similarity scores and metadata.
    """
    results_with_scores = _hybrid_retrieve(
        query=query,
        k=k,
        vector_store=vector_store,
        index_dir=index_dir,
        user_state=user_state,
    )

    formatted_results = []
    for rank, (doc, score) in enumerate(results_with_scores, start=1):
        formatted_results.append({
            "rank": rank,
            "scheme_name": doc.metadata.get("scheme_name", "Unknown"),
            "scheme_id": doc.metadata.get("scheme_id"),
            "department": doc.metadata.get("department", ""),
            "state": doc.metadata.get("state", "All India"),
            "application_link": doc.metadata.get("application_link", ""),
            "score": float(score),
            "content": doc.page_content,
            "metadata": doc.metadata
        })

    return formatted_results


def retrieve_relevant_chunks(
    query: str,
    k: int = 3,
    vector_store: Optional[FAISS] = None,
    index_dir: str = DEFAULT_INDEX_DIR,
    user_state: Optional[str] = None,
) -> List[Document]:
    """
    Given a user question, fetches the top-k most relevant scheme chunks.
    """
    return [
        doc
        for doc, _ in _hybrid_retrieve(
            query=query,
            k=k,
            vector_store=vector_store,
            index_dir=index_dir,
            user_state=user_state,
        )
    ]
