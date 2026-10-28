"""
backend/retriever.py - Retrieval service for Setu AI.
Given a user query (in English, Hindi, or Gujarati), fetches top-k relevant scheme chunks from FAISS.
"""

import os
import sys
import warnings
from typing import List, Dict, Any, Optional, Tuple
from langchain_core.documents import Document

warnings.filterwarnings("ignore", category=DeprecationWarning, module="langchain_community")
from langchain_community.vectorstores import FAISS

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.vector_store import get_or_create_vector_store, DEFAULT_INDEX_DIR

_CACHED_VECTOR_STORE: Optional[FAISS] = None


def get_retriever_vector_store(index_dir: str = DEFAULT_INDEX_DIR) -> FAISS:
    """
    Returns a cached instance of the FAISS vector store.
    """
    global _CACHED_VECTOR_STORE
    if _CACHED_VECTOR_STORE is None:
        _CACHED_VECTOR_STORE = get_or_create_vector_store(index_dir=index_dir)
    return _CACHED_VECTOR_STORE


def retrieve_relevant_chunks(
    query: str,
    k: int = 3,
    vector_store: Optional[FAISS] = None,
    index_dir: str = DEFAULT_INDEX_DIR
) -> List[Document]:
    """
    Given a user question, fetches the top-k most relevant scheme chunks from FAISS.
    Works seamlessly across English, Hindi, and Gujarati.
    """
    if not query or not query.strip():
        return []

    vs = vector_store or get_retriever_vector_store(index_dir=index_dir)
    docs = vs.similarity_search(query.strip(), k=k)
    return docs


def retrieve_chunks_with_scores(
    query: str,
    k: int = 3,
    vector_store: Optional[FAISS] = None,
    index_dir: str = DEFAULT_INDEX_DIR
) -> List[Dict[str, Any]]:
    """
    Fetches top-k relevant chunks along with their similarity/distance scores and metadata.
    Returns structured dicts convenient for UI and evaluation.
    """
    if not query or not query.strip():
        return []

    vs = vector_store or get_retriever_vector_store(index_dir=index_dir)
    results_with_scores = vs.similarity_search_with_score(query.strip(), k=k)
    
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


if __name__ == "__main__":
    test_q = "How much money do farmers get under PM KISAN?"
    print(f"Testing retrieval for: '{test_q}'")
    results = retrieve_chunks_with_scores(test_q, k=3)
    for r in results:
        print(f"Rank {r['rank']}: {r['scheme_name']} (Score: {r['score']:.4f})")
