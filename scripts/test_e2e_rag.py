"""
scripts/test_e2e_rag.py - Comprehensive End-to-End Test Suite for Milestone 3 (Vector Store & RAG)
Verifies:
1. Scheme text formatting & ~500-token chunking.
2. FAISS vector store indexing and loading.
3. Top-k similarity retrieval.
4. RAG answer generation chain across English, Hindi, and Gujarati.
5. Graceful handling of out-of-scope / fallback scenarios.
"""

import os
import sys

# Ensure UTF-8 output on Windows
sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.chunking import load_raw_and_structured_schemes, create_scheme_chunks
from backend.embeddings import get_embeddings
from backend.vector_store import get_or_create_vector_store, DEFAULT_INDEX_DIR
from backend.retriever import retrieve_chunks_with_scores
from backend.rag_chain import answer_question, detect_language


def test_chunking_integrity():
    print("\n[Step 1/5] Testing Chunking Pipeline...")
    schemes = load_raw_and_structured_schemes()
    assert len(schemes) == 25, f"Expected 25 schemes, found {len(schemes)}"
    
    chunks = create_scheme_chunks(schemes, chunk_size_tokens=500, chunk_overlap_tokens=50)
    assert len(chunks) >= 25, f"Expected at least 25 chunks, got {len(chunks)}"
    
    for c in chunks:
        assert "scheme_name" in c.metadata, "Metadata missing scheme_name"
        assert "application_link" in c.metadata, "Metadata missing application_link"
        assert len(c.page_content) > 100, "Chunk content unexpectedly short"
        
    print(f" -> Passed: {len(schemes)} schemes formatted into {len(chunks)} chunks with complete metadata.")


def test_vector_store_health():
    print("\n[Step 2/5] Testing FAISS Vector Store...")
    vs = get_or_create_vector_store()
    assert vs is not None, "Vector store could not be loaded or created"
    assert os.path.exists(DEFAULT_INDEX_DIR), "FAISS index directory missing"
    assert os.path.exists(os.path.join(DEFAULT_INDEX_DIR, "index.faiss")), "index.faiss file missing"
    print(f" -> Passed: FAISS index is intact at {DEFAULT_INDEX_DIR}")


def test_retrieval_functionality():
    print("\n[Step 3/5] Testing Top-K Retrieval Functionality...")
    sample_q = "How much financial support is given under PM-KISAN?"
    results = retrieve_chunks_with_scores(sample_q, k=3)
    assert len(results) == 3, f"Expected 3 results, got {len(results)}"
    assert results[0]["scheme_name"] == "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)", "Rank 1 mismatch for PM-KISAN"
    print(f" -> Passed: Top-3 retrieved with Rank 1 matching {results[0]['scheme_name']}")


def test_multilingual_rag_generation():
    print("\n[Step 4/5] Testing RAG Answer Generation (English, Gujarati, Hindi)...")
    
    cases = [
        ("English", "What are the benefits of Pradhan Mantri Fasal Bima Yojana (PMFBY)?", "PMFBY"),
        ("Gujarati", "મને ખેતરમાં નવું ટ્રેક્ટર ખરીદવા માટે કઈ સહાય મળે?", "i-Khedut"),
        ("Hindi", "पेंशन योजना के तहत 60 साल बाद कितनी पेंशन मिलती है?", "Maan Dhan")
    ]
    
    for lang, q, keyword in cases:
        detected = detect_language(q)
        assert detected == lang, f"Language detection mismatch for {lang}: got {detected}"
        res = answer_question(q, k=2)
        assert res["language"] == lang, f"Answer language mismatch for {lang}"
        assert len(res["answer"]) > 100, f"Answer unexpectedly short for {lang}"
        print(f" -> Passed [{lang}]: Question '{q[:35]}...' -> Matched {res['primary_scheme']}")


def test_out_of_scope_handling():
    print("\n[Step 5/5] Testing Out-Of-Scope Query Handling...")
    out_q = "How to buy Bitcoin cryptocurrency online?"
    res = answer_question(out_q, k=2)
    assert res is not None
    assert "1800-180-1551" in res["answer"], "Expected helpline reference in farmer advice"
    print(" -> Passed: Out-of-scope query handled gracefully with official helpline guidance.")


def run_all_e2e_tests():
    print("=" * 80)
    print("SETU AI - MILESTONE 3 END-TO-END VERIFICATION SUITE")
    print("=" * 80)
    
    test_chunking_integrity()
    test_vector_store_health()
    test_retrieval_functionality()
    test_multilingual_rag_generation()
    test_out_of_scope_handling()
    
    print("\n" + "=" * 80)
    print("ALL MILESTONE 3 E2E TESTS PASSED SUCCESSFULLY! (100% HEALTH)")
    print("=" * 80)


if __name__ == "__main__":
    run_all_e2e_tests()
