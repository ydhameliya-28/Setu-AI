"""
scripts/test_retrieval.py - Manual & automated retrieval quality evaluation for Setu AI.
Tests 10 realistic questions Indian & Gujarati farmers ask, checking if the right scheme chunks come back.
"""

import os
import sys

# Ensure UTF-8 output on Windows
sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.retriever import retrieve_chunks_with_scores

SAMPLE_QUESTIONS = [
    {
        "id": 1,
        "question": "How much annual financial assistance do farmers receive under PM-KISAN and in how many installments?",
        "expected_scheme": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "language": "English",
        "domain": "Direct Income Support"
    },
    {
        "id": 2,
        "question": "Which crop insurance scheme provides financial compensation for crop failure due to drought, flood, or unseasonal rain?",
        "expected_scheme": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "language": "English",
        "domain": "Crop Insurance"
    },
    {
        "id": 3,
        "question": "How can small farmers get short-term credit or loans for agricultural seeds and fertilizers with low interest rates?",
        "expected_scheme": "Kisan Credit Card (KCC)",
        "language": "English",
        "domain": "Agricultural Credit"
    },
    {
        "id": 4,
        "question": "Which government scheme offers subsidy for installing standalone solar agriculture irrigation pumps?",
        "expected_scheme": "PM KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
        "language": "English",
        "domain": "Solar Irrigation"
    },
    {
        "id": 5,
        "question": "Where can a farmer get their farm soil tested for nutrient deficiencies and get fertilizer dosage recommendations?",
        "expected_scheme": "Soil Health Card Scheme",
        "language": "English",
        "domain": "Soil & Nutrients"
    },
    {
        "id": 6,
        "question": "Is there a pension scheme for small and marginal farmers providing Rs 3000 monthly pension after 60 years of age?",
        "expected_scheme": "Pradhan Mantri Kisan Maan Dhan Yojana (PM-KMY)",
        "language": "English",
        "domain": "Farmer Pension"
    },
    {
        "id": 7,
        "question": "I am a farmer in Gujarat looking for government subsidy to purchase a new tractor on the i-Khedut portal.",
        "expected_scheme": "i-Khedut Tractor Sahay",
        "language": "English",
        "domain": "Farm Mechanization (Gujarat)"
    },
    {
        "id": 8,
        "question": "In Gujarat, which scheme provides financial assistance for building an on-farm crop storage godown or warehouse to prevent crop damage?",
        "expected_scheme": "Mukhya Mantri Pak Sangrah Yojana",
        "language": "English",
        "domain": "Storage Infrastructure (Gujarat)"
    },
    {
        "id": 9,
        "question": "What accidental insurance compensation is provided to registered Khatedar farmers in Gujarat in case of accidental death or permanent disability?",
        "expected_scheme": "Khedut Akasmat Vima Yojana",
        "language": "English",
        "domain": "Accident Insurance (Gujarat)"
    },
    {
        "id": 10,
        "question": "How can I get government subsidy or loan support to establish a commercial dairy farm or purchase milch cattle?",
        "expected_scheme": "Dairy Entrepreneurship Development Scheme (DEDS)",
        "language": "English",
        "domain": "Dairy & Animal Husbandry"
    }
]


def run_retrieval_tests(k: int = 3):
    print("=" * 80)
    print("SETU AI - RETRIEVAL QUALITY EVALUATION (10 SAMPLE QUESTIONS)")
    print("=" * 80)

    top1_matches = 0
    top3_matches = 0
    total = len(SAMPLE_QUESTIONS)

    for item in SAMPLE_QUESTIONS:
        qid = item["id"]
        query = item["question"]
        expected = item["expected_scheme"]
        domain = item["domain"]

        print(f"\n[Test #{qid}] Domain: {domain}")
        print(f"Query: \"{query}\"")
        print(f"Target Expected Scheme: {expected}")

        results = retrieve_chunks_with_scores(query, k=k)
        retrieved_schemes = [r["scheme_name"] for r in results]

        is_top1 = len(retrieved_schemes) > 0 and retrieved_schemes[0] == expected
        is_top3 = expected in retrieved_schemes

        if is_top1:
            top1_matches += 1
            status = "PASS (Rank 1)"
        elif is_top3:
            rank = retrieved_schemes.index(expected) + 1
            top3_matches += 1
            status = f"PASS (Rank {rank})"
        else:
            status = "FAIL"

        print(f"Retrieval Status: {status}")
        for r in results:
            marker = " -> [TARGET]" if r["scheme_name"] == expected else ""
            print(f"   Rank {r['rank']}: {r['scheme_name']} (L2 Distance: {r['score']:.4f}){marker}")

    print("\n" + "=" * 80)
    print("RETRIEVAL EVALUATION SUMMARY:")
    print(f"Total Questions Evaluated: {total}")
    print(f"Top-1 Precision: {top1_matches}/{total} ({top1_matches/total*100:.1f}%)")
    print(f"Top-3 Recall:    {(top1_matches + top3_matches)}/{total} ({(top1_matches + top3_matches)/total*100:.1f}%)")
    print("=" * 80)


if __name__ == "__main__":
    run_retrieval_tests(k=3)
