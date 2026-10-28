"""
scripts/test_multilingual.py - Multilingual RAG Chain Evaluation (Gujarati & Hindi)
Tests retrieval and RAG answer generation with realistic farmer questions in Gujarati and Hindi.
"""

import os
import sys

# Ensure UTF-8 output on Windows
sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.rag_chain import answer_question

MULTILINGUAL_TEST_CASES = [
    # GUJARATI TEST SUITE
    {
        "id": "GUJ-01",
        "language": "Gujarati",
        "question": "પીએમ કિસાન યોજનામાં દર વર્ષે કેટલા રૂપિયા મળે છે અને કેટલા હપ્તામાં મળે છે?",
        "expected_scheme": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "topic": "વાર્ષિક સહાય અને હપ્તા (PM-KISAN)"
    },
    {
        "id": "GUJ-02",
        "language": "Gujarati",
        "question": "મને ખેતરમાં નવું ટ્રેક્ટર ખરીદવા માટે ગુજરાત સરકાર તરફથી કેટલી સબસિડી મળે?",
        "expected_scheme": "i-Khedut Tractor Sahay",
        "topic": "ટ્રેક્ટર ખરીદવા સહાય (i-Khedut)"
    },
    {
        "id": "GUJ-03",
        "language": "Gujarati",
        "question": "કમોસમી વરસાદ કે દુષ્કાળમાં પાક નુકસાન થાય તો કઈ વીમા યોજનામાં વળતર મળે?",
        "expected_scheme": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "topic": "પાક નુકસાન વળતર (PMFBY)"
    },
    {
        "id": "GUJ-04",
        "language": "Gujarati",
        "question": "ખેતરમાં પાક સાચવવા ગોડાઉન અથવા સંગ્રહ સ્ટ્રક્ચર બનાવવા માટે કઈ યોજના છે?",
        "expected_scheme": "Mukhya Mantri Pak Sangrah Yojana",
        "topic": "ખેત ગોડાઉન સહાય (Pak Sangrah)"
    },
    {
        "id": "GUJ-05",
        "language": "Gujarati",
        "question": "જમીન ચકાસણી અને ખાતરની યોગ્ય માત્રા જાણવા માટે કયું કાર્ડ કઢાવવું પડે?",
        "expected_scheme": "Soil Health Card Scheme",
        "topic": "માટી પરીક્ષણ (Soil Health Card)"
    },

    # HINDI TEST SUITE
    {
        "id": "HIN-01",
        "language": "Hindi",
        "question": "पीएम किसान सम्मान निधि योजना के तहत किसानों को कितने रुपये की वित्तीय सहायता मिलती है?",
        "expected_scheme": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "topic": "वार्षिक आय सहायता (PM-KISAN)"
    },
    {
        "id": "HIN-02",
        "language": "Hindi",
        "question": "सोलर सिंचाई पंप लगाने के लिए किसानों को कौन सी योजना में सब्सिडी मिलती है?",
        "expected_scheme": [
            "PM KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
            "Suryashakti Kisan Yojana (SKY)"
        ],
        "topic": "सोलर पंप सब्सिडी (PM-KUSUM / SKY)"
    },
    {
        "id": "HIN-03",
        "language": "Hindi",
        "question": "छोटे और सीमांत किसानों के लिए 60 वर्ष की आयु के बाद 3000 रुपये पेंशन की कौन सी योजना है?",
        "expected_scheme": "Pradhan Mantri Kisan Maan Dhan Yojana (PM-KMY)",
        "topic": "किसान पेंशन योजना (PM-KMY)"
    },
    {
        "id": "HIN-04",
        "language": "Hindi",
        "question": "कम ब्याज दर पर खाद और बीज खरीदने के लिए किसानों को कौन सा लोन कार्ड मिलता है?",
        "expected_scheme": "Kisan Credit Card (KCC)",
        "topic": "कम ब्याज कृषि ऋण (KCC)"
    },
    {
        "id": "HIN-05",
        "language": "Hindi",
        "question": "डेयरी फार्मिंग शुरू करने और दुधारू गाय-भैंस खरीदने के लिए सरकारी लोन सब्सिडी किस योजना में है?",
        "expected_scheme": "Dairy Entrepreneurship Development Scheme (DEDS)",
        "topic": "डेयरी उद्यमिता विकास (DEDS)"
    }
]


def run_multilingual_tests():
    print("=" * 80)
    print("SETU AI - MULTILINGUAL RAG CHAIN EVALUATION (GUJARATI & HINDI)")
    print("=" * 80)

    passed_count = 0
    total = len(MULTILINGUAL_TEST_CASES)

    for test in MULTILINGUAL_TEST_CASES:
        tid = test["id"]
        lang = test["language"]
        q = test["question"]
        expected = test["expected_scheme"]
        expected_list = expected if isinstance(expected, list) else [expected]
        topic = test["topic"]

        print(f"\n[{tid}] Language: {lang} | Topic: {topic}")
        print(f"Question: \"{q}\"")
        print(f"Target Expected Scheme: {' / '.join(expected_list)}")

        result = answer_question(q, k=3)
        detected_lang = result["language"]
        primary = result["primary_scheme"]
        retrieved = [s["scheme_name"] for s in result["retrieved_schemes"]]
        answer = result["answer"]

        # Check retrieval success
        retrieval_pass = any(s in retrieved or primary == s for s in expected_list)
        lang_pass = (detected_lang == lang)

        if retrieval_pass and lang_pass:
            status = "PASS"
            passed_count += 1
        elif retrieval_pass:
            status = "PARTIAL (Language mismatch)"
        else:
            status = "FAIL (Retrieval mismatch)"

        print(f"Result Status: {status} | Detected Language: {detected_lang}")
        print(f"Top Matched Scheme: {primary}")
        print("-" * 50)
        print("GENERATED ANSWER PREVIEW:")
        # Print first 4 lines of answer
        for line in answer.split("\n")[:6]:
            print(f"  {line}")
        print("  ...")
        print("-" * 50)

    print("\n" + "=" * 80)
    print(f"MULTILINGUAL EVALUATION COMPLETE: {passed_count}/{total} Passed ({(passed_count/total)*100:.1f}%)")
    print("=" * 80)


if __name__ == "__main__":
    run_multilingual_tests()
