"""
backend/retriever.py - Retrieval service for Setu AI.
Given a user query (in English, Hindi, or Gujarati), fetches top-k relevant scheme chunks from FAISS,
with a resilient keyword fallback over scheme_chunks.json.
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

from backend.vector_store import get_or_create_vector_store, DEFAULT_INDEX_DIR

_CACHED_VECTOR_STORE: Optional[FAISS] = None


def get_retriever_vector_store(index_dir: str = DEFAULT_INDEX_DIR) -> FAISS:
    """Returns a cached instance of the FAISS vector store."""
    global _CACHED_VECTOR_STORE
    if _CACHED_VECTOR_STORE is None:
        _CACHED_VECTOR_STORE = get_or_create_vector_store(index_dir=index_dir)
    return _CACHED_VECTOR_STORE


def _keyword_fallback_search(query: str, k: int = 3) -> List[Tuple[Document, float]]:
    """Lightweight keyword search fallback over scheme_chunks.json if FAISS retrieval fails."""
    chunks_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "data", "scheme_chunks.json"))
    if not os.path.exists(chunks_path):
        return []
    try:
        with open(chunks_path, "r", encoding="utf-8") as f:
            raw_chunks = json.load(f)
    except Exception:
        return []

    terms = [t for t in re.findall(r"[a-zA-Z0-9_\u0900-\u097F\u0A80-\u0AFF]+", query.lower()) if len(t) > 1]
    scored: List[Tuple[float, Document]] = []
    for entry in raw_chunks:
        text = entry.get("page_content") or entry.get("text") or ""
        meta = entry.get("metadata") or {}
        haystack = f"{meta.get('scheme_name', '')} {text}".lower()
        hits = sum(3.0 if t in str(meta.get("scheme_name", "")).lower() else 1.0 for t in terms if t in haystack)
        if hits > 0:
            scored.append((1.0 / (1.0 + hits), Document(page_content=text, metadata=meta)))

    scored.sort(key=lambda pair: pair[0])
    return [(doc, score) for score, doc in scored[:k]]


def retrieve_chunks_with_scores(
    query: str,
    k: int = 3,
    vector_store: Optional[FAISS] = None,
    index_dir: str = DEFAULT_INDEX_DIR
) -> List[Dict[str, Any]]:
    """
    Fetches top-k relevant chunks along with similarity scores and metadata.
    Falls back gracefully to keyword matching if FAISS throws.
    """
    if not query or not query.strip():
        return []

    results_with_scores: List[Tuple[Document, float]] = []
    try:
        vs = vector_store or get_retriever_vector_store(index_dir=index_dir)
        results_with_scores = vs.similarity_search_with_score(query.strip(), k=k)
    except Exception as e:
        print(f"[Setu AI Retriever] FAISS search fallback triggered: {e}")
        results_with_scores = _keyword_fallback_search(query.strip(), k=k)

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
    index_dir: str = DEFAULT_INDEX_DIR
) -> List[Document]:
    """
    Given a user question, fetches the top-k most relevant scheme chunks.
    """
    if not query or not query.strip():
        return []

    try:
        vs = vector_store or get_retriever_vector_store(index_dir=index_dir)
        return vs.similarity_search(query.strip(), k=k)
    except Exception as e:
        print(f"[Setu AI Retriever] FAISS similarity_search fallback triggered: {e}")
        return [doc for doc, _ in _keyword_fallback_search(query.strip(), k=k)]
