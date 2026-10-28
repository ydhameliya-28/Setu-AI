"""
backend/chunking.py - Scheme text formatting and token-aware chunking for Setu AI.
Splits each scheme's full text into ~500-token chunks with slight overlap.
"""

import os
import json
from typing import List, Dict, Any, Optional
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Comprehensive multilingual keywords and domain terms for each scheme to ensure high recall
# across English, Hindi, and Gujarati queries.
SCHEME_MULTILINGUAL_ALIASES = {
    "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)": [
        "પીએમ કિસાન", "પ્રધાનમંત્રી કિસાન સન્માન નિધિ યોજના", "पीएम किसान", 
        "6000 financial assistance", "annual financial assistance", "3 installments", "income support", 
        "વાર્ષિક 6000 સહાય", "ખેડૂત સહાય", "હપ્તો", "किस्त", "direct income transfer"
    ],
    "Pradhan Mantri Fasal Bima Yojana (PMFBY)": [
        "પાક વીમો", "પ્રધાનમંત્રી ફસલ બીમા યોજના", "ફસલ બીમા", "फसल बीमा", 
        "crop insurance", "drought flood natural calamities", "unseasonal rain",
        "કમોસમી વરસાદ", "દુષ્કાળ", "પાક નુકસાન વળતર", "नुकसान मुआवजा", "financial compensation"
    ],
    "Kisan Credit Card (KCC)": [
        "કિસાન ક્રેડિટ કાર્ડ", "કિસાન લોન", "किसान क्रेडिट कार्ड", "केसीसी",
        "crop loan", "agricultural credit", "low interest farming loan", "short term credit",
        "seeds and fertilizers loan", "agricultural inputs credit", "short term crop loan",
        "खाद और बीज ऋण", "कम ब्याज कृषि ऋण", "किसान लोन", "केसीसी कार्ड", "सस्ता कृषि कर्ज",
        "ખેતી ધિરાણ", "ઓછા વ્યાજે લોન", "બિયારણ ખાતર લોન", "ધિરાણ કાર્ડ"
    ],
    "Soil Health Card Scheme": [
        "સોઈલ હેલ્થ કાર્ડ", "જમીન આરોગ્ય કાર્ડ", "मृदा स्वास्थ्य कार्ड",
        "soil testing", "nutrient deficiency", "fertilizer recommendations", "dosage recommendations",
        "soil testing laboratory", "farm soil tested", "NPK nutrients",
        "જમીન ચકાસણી", "માટી પરીક્ષણ", "ખાતર ભલામણ", "પોષક તત્વોની ખામી"
    ],
    "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)": [
        "પ્રધાનમંત્રી કૃષિ સિંચાઈ યોજના", "ટપક સિંચાઈ", "ફુવારા પદ્ધતિ", "प्रधानमंत्री कृषि सिंचाई योजना",
        "micro irrigation", "drip irrigation", "sprinkler system", "water conservation",
        "સિંચાઈ સહાય", "પાણી પુરવઠો", "ડ્રીપ ઇરીગેશન સબસિડી"
    ],
    "Paramparagat Krishi Vikas Yojana (PKVY)": [
        "પરંપરાગત કૃષિ વિકાસ યોજના", "પ્રાકૃતિક ખેતી", "સજીવ ખેતી", "પરંપરાગત ખેતી", "जैविक खेती",
        "organic farming", "natural farming cluster", "50000 financial assistance",
        "જૈવિક ખાતર", "દેશી ખેતી પદ્ધતિ"
    ],
    "National Agriculture Market (e-NAM)": [
        "ઈ-નામ", "રાષ્ટ્રીય કૃષિ બજાર", "ઇ-નામ પોર્ટલ", "राष्ट्रीय कृषि बाजार", "ई-नाम",
        "e-nam mandi", "online agricultural trading", "apmc market transparency",
        "મંડી ભાવ", "પાક ઓનલાઈન વેચાણ", "બજાર ભાવ"
    ],
    "Agricultural Marketing Infrastructure (AMI) / Gramin Bhandaran Yojana": [
        "ગ્રામીણ ભંડારણ યોજના", "કૃષિ માર્કેટિંગ ઇન્ફ્રાસ્ટ્રક્ચર", "ग्रामीण भंडारण योजना",
        "rural godown", "warehouse subsidy", "cold storage infrastructure",
        "ગોડાઉન સહાય", "અનાજ સંગ્રહ", "વેરહાઉસ સબસિડી"
    ],
    "Livestock Insurance Scheme": [
        "પશુ વીમો", "પશુધન વીમા યોજના", "ગાય ભેંસ વીમો", "पशु बीमा योजना",
        "cattle insurance", "livestock death compensation", "dairy animal protection",
        "દુધાળા પશુ વીમો", "પશુ મૃત્યુ સહાય"
    ],
    "Dairy Entrepreneurship Development Scheme (DEDS)": [
        "ડેરી સાહસિકતા વિકાસ યોજના", "ડેરી ફાર્મિંગ લોન", "ડેરી સબસિડી", "डेयरी उद्यमिता विकास योजना",
        "dairy farming subsidy", "commercial dairy farm", "milch cattle purchase", "milk booth setup",
        "દૂધ ઉત્પાદન સહાય", "તબેલો બનાવવા સહાય"
    ],
    "PM KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)": [
        "પીએમ કુસુમ યોજના", "સોલાર પંપ યોજના", "સોલર વોટર પંપ", "सोलर पंप योजना", "पीएम कुसुम",
        "solar agriculture pump subsidy", "standalone solar irrigation pump", "grid connected solar",
        "સૂર્ય ઊર્જા પંપ", "સોલાર પેનલ ખેતી સહાય"
    ],
    "Rashtriya Krishi Vikas Yojana (RKVY)": [
        "રાષ્ટ્રીય કૃષિ વિકાસ યોજના", "કૃષિ વિકાસ પ્રકલ્પ", "राष्ट्रीय कृषि विकास योजना",
        "holistic agricultural development", "state agriculture mission", "farmer empowerment",
        "ખેતી વિકાસ ગ્રાન્ટ"
    ],
    "Agriculture Infrastructure Fund (AIF)": [
        "કૃષિ ઇન્ફ્રાસ્ટ્રક્ચર ફંડ", "એઆઈએફ", "कृषि अवसंरचना कोष",
        "post-harvest management", "cold chain setup", "primary processing center",
        "પ્રોસેસિંગ યુનિટ લોન", "સંગ્રહ સુવિધા"
    ],
    "Sub-Mission on Agricultural Mechanization (SMAM)": [
        "કૃષિ યાંત્રીકીકરણ યોજના", "ખેતી ઓજારો સહાય", "સ્મામ", "कृषि यंत्रीकरण उप-मिशन",
        "agricultural mechanization subsidy", "farm equipment tools subsidy", "custom hiring center",
        "રોટાવેટર થ્રેશર સબસિડી", "ખેત ઓજારો"
    ],
    "Pradhan Mantri Kisan Maan Dhan Yojana (PM-KMY)": [
        "પીએમ કિસાન માનધન યોજના", "ખેડૂત પેન્શન યોજના", "વૃદ્ધાવસ્થા પેન્શન", "किसान मानधन योजना", "किसान पेंशन",
        "farmer pension scheme", "3000 rupees monthly pension after 60 years", "small marginal farmer pension",
        "માસિક પેન્શન", "વૃદ્ધ પેન્શન"
    ],
    "Ayushman Bharat PM-JAY": [
        "આયુષ્માન ભારત યોજના", "પીએમ જેવાય", "મા અમૃતમ કાર્ડ", "आयुष्मान भारत", "पीएम जन आरोग्य योजना",
        "free medical treatment up to 5 lakh", "cashless hospital treatment", "poor families health cover",
        "મફત સારવાર", "હોસ્પિટલ સહાય"
    ],
    "Pradhan Mantri Awas Yojana - Gramin (PMAY-G)": [
        "પ્રધાનમંત્રી આવાસ યોજના ગ્રામીણ", "પાકું મકાન સહાય", "ઘર બનાવવા સહાય", "प्रधानमंत्री आवास योजना ग्रामीण",
        "pucca house financial assistance", "rural homeless housing scheme", "kutcha house reconstruction",
        "મકાન બનાવવા સહાય", "ગ્રામીણ આવાસ"
    ],
    "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)": [
        "મનરેગા", "મહાત્મા ગાંધી રોજગાર યોજના", "100 દિવસ રોજગારી", "मनरेगा", "ग्रामीण रोजगार गारंटी",
        "100 days guaranteed wage employment", "rural manual unskilled work", "job card",
        "રોજગાર કાર્ડ", "ગ્રામીણ મજૂરી"
    ],
    "Mukhya Mantri Pak Sangrah Yojana": [
        "મુખ્યમંત્રી પાક સંગ્રહ યોજના", "ગુજરાત ખેત ગોડાઉન સહાય", "મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર", "मुख्यमंत्री पाक संग्रह योजना",
        "gujarat crop storage godown subsidy", "on-farm storage structure 30000 50000 assistance", "prevent crop damage",
        "અનાજ ગોડાઉન સહાય ગુજરાત", "ખેતરમાં ગોડાઉન"
    ],
    "i-Khedut Tractor Sahay": [
        "આઈ-ખેડૂત ટ્રેક્ટર સહાય", "ગુજરાત ટ્રેક્ટર સબસિડી", "ટ્રેક્ટર ખરીદવા સહાય", "આઈ ખેડૂત પોર્ટલ", "ट्रैक्टर सहायता योजना गुजरात",
        "ikhedut portal tractor assistance", "gujarat tractor purchase subsidy 45000", "small marginal farmer priority",
        "નવું ટ્રેક્ટર સહાય", "ખેડૂત ટ્રેક્ટર સહાય"
    ],
    "Khedut Akasmat Vima Yojana": [
        "ખેડૂત અકસ્માત વીમા યોજના", "ખાતેદાર ખેડૂત અકસ્માત સહાય", "ગુજરાત અકસ્માત વીમો", "किसान दुर्घटना बीमा योजना गुजरात",
        "gujarat farmer accidental death disability insurance", "2 lakh compensation khatedar khedut", "accidental relief",
        "અકસ્માતે મૃત્યુ વળતર 2 લાખ"
    ],
    "Sardar Patel Krushi Puraskar": [
        "સરદાર પટેલ કૃષિ પુરસ્કાર", "શ્રેષ્ઠ ખેડૂત એવોર્ડ", "કૃષિ સંશોધન ઇનામ", "सरदार पटेल कृषि पुरस्कार",
        "innovative progressive farmer prize gujarat", "agricultural excellence award", "yield breakthrough recognition",
        "પ્રગતિશીલ ખેડૂત પુરસ્કાર"
    ],
    "Suryashakti Kisan Yojana (SKY)": [
        "સૂર્યશક્તિ કિસાન યોજના", "સ્કાય યોજના", "સોલાર વીજળી ખેડૂત", "सूर्यशक्ति किसान योजना", "स्काई योजना",
        "grid connected solar power gujarat farmers", "solar feeder scheme", "surplus solar power earnings",
        "ખેડૂત સોલર પેનલ વીજળી વેચાણ"
    ],
    "Gujarat Mukhya Mantri Kisan Sahay Yojana": [
        "મુખ્યમંત્રી કિસાન સહાય યોજના", "અનાવૃષ્ટિ અતિવૃષ્ટિ પાક નુકસાન સહાય", "ગુજરાત કિસાન સહાય", "मुख्यमंत्री किसान सहाय योजना",
        "gujarat zero premium crop calamity compensation", "heavy rain flood drought crop loss relief", "8-A landholder relief",
        "પાક નુકસાની વળતર ગુજરાત", "કમોસમી વરસાદ સહાય"
    ],
    "Mukhya Mantri Pashupalan Khadak Nidhi": [
        "મુખ્યમંત્રી પશુપાલન ખડક નિધિ", "પશુ આહાર ઘાસચારો સહાય", "પશુપાલક રાહત નિધિ", "मुख्यमंत्री पशुपालन खड़क निधि",
        "gujarat livestock fodder cattle feed subsidy", "animal husbandry drought emergency feed", "livestock owners assistance",
        "પશુ ખાણદાણ સહાય", "ઘાસચારો સહાય ગુજરાત"
    ],
}


import sys

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass


def build_scheme_full_text(scheme: Dict[str, Any], scheme_id: int) -> str:
    """
    Synthesizes a rich, authoritative, and farmer-oriented full text for a scheme,
    including eligibility criteria, benefits, keywords, required documents, and instructions.
    """
    name = scheme.get("scheme_name", "").strip()
    department = scheme.get("department", "Government of India / Gujarat").strip()
    description = scheme.get("description", "").strip()
    benefit = scheme.get("benefit", "").strip()
    raw_eligibility = scheme.get("raw_eligibility_text", "").strip()
    link = scheme.get("application_link", "Official government portal").strip()
    
    rules = scheme.get("eligibility_rules", {})
    state = rules.get("state", "All India")
    age_min = rules.get("age_min")
    age_max = rules.get("age_max")
    land_max = rules.get("land_size_max")
    income_max = rules.get("income_max")
    category = rules.get("category", "Any")
    occupation = rules.get("occupation", "Farmer")
    gender = rules.get("gender", "Any")
    other_conditions = rules.get("other_conditions", "")

    # Format structured eligibility summary
    age_str = f"{age_min} to {age_max} years" if (age_min and age_max) else (f"Min {age_min} years" if age_min else (f"Max {age_max} years" if age_max else "No age restriction"))
    land_str = f"Up to {land_max} hectares" if land_max else "No maximum land size limit (all landholders / tenant farmers as per rules)"
    income_str = f"Up to Rs {income_max} per year" if income_max else "No specific income limit specified"

    # Multilingual search anchors
    aliases = SCHEME_MULTILINGUAL_ALIASES.get(name, [])
    alias_str = " | ".join(aliases) if aliases else name

    is_gujarat = "Gujarat" in state or "Khedut" in name or "Pak Sangrah" in name or "Suryashakti" in name

    docs_required = (
        "1. 7/12 and 8-A land record documents (જમીન નકલ / સાત બાર અને આઠ અ).\n"
        "2. Aadhaar Card of the applicant (આધાર કાર્ડ).\n"
        "3. Bank passbook / cancelled cheque linked to Aadhaar for direct benefit transfer (બેંક પાસબુક).\n"
        "4. Active mobile number linked with Aadhaar.\n"
        "5. Caste certificate (for SC/ST reservation subsidies)."
        if is_gujarat else
        "1. Aadhaar Card (आधार कार्ड).\n"
        "2. Land ownership papers / Khasra-Khatauni / Revenue records.\n"
        "3. Bank account passbook with IFSC code (Aadhaar linked for DBT).\n"
        "4. Mobile number registered with Aadhaar.\n"
        "5. Passport size photographs."
    )

    how_to_apply = (
        f"Online Application: Visit the official portal ({link}) or i-Khedut portal (ikhedut.gujarat.gov.in).\n"
        f"Offline Assistance: Visit the village Gram Panchayat VCE (Village Computer Entrepreneur), "
        f"nearest Taluka Panchayat agriculture officer, or Common Service Center (CSC).\n"
        f"Toll-free Kisan Helpline: 1800-180-1551 (Kisan Call Center) for guidance."
    )

    text_parts = [
        f"SCHEME NAME: {name}",
        f"SCHEME ID: {scheme_id}",
        f"MINISTRY / DEPARTMENT: {department}",
        f"APPLICABLE STATE / REGION: {state}",
        f"SEARCH KEYWORDS & MULTILINGUAL ALIASES: {alias_str}",
        "",
        "OVERVIEW & OBJECTIVE:",
        description,
        "",
        "BENEFITS & FINANCIAL ASSISTANCE:",
        benefit,
        "",
        "ELIGIBILITY CRITERIA & RULES:",
        f"- Target Beneficiary Occupation: {occupation}",
        f"- Target State/Region: {state}",
        f"- Age Eligibility: {age_str}",
        f"- Land Holding Requirement: {land_str}",
        f"- Income Ceiling: {income_str}",
        f"- Social Category: {category}",
        f"- Gender Eligibility: {gender}",
        f"- Specific Exclusions & Conditions: {other_conditions}" if other_conditions else "",
        f"- Detailed Eligibility Description: {raw_eligibility}",
        "",
        "DOCUMENTS REQUIRED FOR APPLICATION:",
        docs_required,
        "",
        "HOW TO APPLY & ASSISTANCE CHANNELS:",
        how_to_apply,
        f"Official Application URL: {link}"
    ]

    return "\n".join(p for p in text_parts if p is not None)


def load_raw_and_structured_schemes(data_dir: str = "data/structured") -> List[Dict[str, Any]]:
    """
    Loads all schemes from data/structured, sorted by filename.
    """
    if not os.path.exists(data_dir):
        # Fallback to data/cleaned if structured doesn't exist
        data_dir = "data/cleaned"
    
    files = sorted([f for f in os.listdir(data_dir) if f.endswith(".json")])
    schemes = []
    
    for idx, fname in enumerate(files, start=1):
        fpath = os.path.join(data_dir, fname)
        with open(fpath, "r", encoding="utf-8") as f:
            data = json.load(f)
            data["_id"] = idx
            data["_filename"] = fname
            schemes.append(data)
            
    return schemes


def create_scheme_chunks(
    schemes: Optional[List[Dict[str, Any]]] = None,
    chunk_size_tokens: int = 500,
    chunk_overlap_tokens: int = 50
) -> List[Document]:
    """
    Transforms raw/structured schemes into full text representations and splits
    each scheme's text into ~500-token chunks with ~50-token overlap using LangChain.
    
    Returns a list of LangChain Document objects with rich metadata.
    """
    if schemes is None:
        schemes = load_raw_and_structured_schemes()

    # Use word-token length function to ensure chunks align precisely with ~500 tokens
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size_tokens,
        chunk_overlap=chunk_overlap_tokens,
        length_function=lambda text: len(text.split()),
        separators=["\n\n", "\n", ". ", " ", ""]
    )

    all_chunks: List[Document] = []

    for scheme in schemes:
        scheme_id = scheme.get("_id", 1)
        scheme_name = scheme.get("scheme_name", "Unknown Scheme")
        department = scheme.get("department", "")
        rules = scheme.get("eligibility_rules", {})
        state = rules.get("state", "All India")
        application_link = scheme.get("application_link", "")

        full_text = build_scheme_full_text(scheme, scheme_id)

        # Split text into chunks
        split_texts = text_splitter.split_text(full_text)
        total_chunks = len(split_texts)

        for chunk_idx, chunk_text in enumerate(split_texts):
            chunk_doc = Document(
                page_content=chunk_text,
                metadata={
                    "scheme_id": scheme_id,
                    "scheme_name": scheme_name,
                    "department": department,
                    "state": state,
                    "application_link": application_link,
                    "chunk_index": chunk_idx,
                    "total_chunks": total_chunks,
                    "token_count": len(chunk_text.split()),
                    "char_count": len(chunk_text),
                }
            )
            all_chunks.append(chunk_doc)

    return all_chunks


if __name__ == "__main__":
    schemes = load_raw_and_structured_schemes()
    print(f"Loaded {len(schemes)} schemes from data directory.")
    
    chunks = create_scheme_chunks(schemes, chunk_size_tokens=500, chunk_overlap_tokens=50)
    print(f"Created {len(chunks)} chunks across {len(schemes)} schemes.")
    
    token_counts = [c.metadata["token_count"] for c in chunks]
    print(f"Avg tokens per chunk: {sum(token_counts)/len(token_counts):.1f} | Min: {min(token_counts)} | Max: {max(token_counts)}")
    print("\n--- SAMPLE CHUNK (First 250 chars) ---")
    print(chunks[0].page_content[:250].encode('ascii', errors='replace').decode('ascii') + "...")
    print(f"\nMetadata: {chunks[0].metadata}")

