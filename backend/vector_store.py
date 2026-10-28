"""
backend/vector_store.py - FAISS index creation, persistence, and loading for Setu AI.
"""

import os
import sys
import warnings
from typing import Optional, List

warnings.filterwarnings("ignore", category=DeprecationWarning, module="langchain_community")
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

# Ensure root directory is accessible
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.chunking import load_raw_and_structured_schemes, create_scheme_chunks
from backend.embeddings import get_embeddings

DEFAULT_INDEX_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "faiss_index"))


def build_and_save_vector_store(
    index_dir: str = DEFAULT_INDEX_DIR,
    chunks: Optional[List[Document]] = None,
    force_rebuild: bool = True
) -> FAISS:
    """
    Chunks schemes, embeds documents using the active embedding model (Gemini or offline),
    builds the FAISS vector store, and saves it to index_dir.
    """
    if chunks is None:
        schemes = load_raw_and_structured_schemes()
        print(f"[Setu AI VectorStore] Loaded {len(schemes)} schemes.")
        chunks = create_scheme_chunks(schemes)
        print(f"[Setu AI VectorStore] Generated {len(chunks)} chunks.")

    embeddings = get_embeddings()
    print(f"[Setu AI VectorStore] Generating embeddings for {len(chunks)} chunks...")
    
    vector_store = FAISS.from_documents(documents=chunks, embedding=embeddings)
    
    os.makedirs(index_dir, exist_ok=True)
    vector_store.save_local(index_dir)
    print(f"[Setu AI VectorStore] Successfully built and saved FAISS index to {index_dir}")
    
    return vector_store


def load_vector_store(index_dir: str = DEFAULT_INDEX_DIR) -> FAISS:
    """
    Loads an existing FAISS index from disk.
    """
    if not os.path.exists(index_dir) or not os.path.exists(os.path.join(index_dir, "index.faiss")):
        raise FileNotFoundError(f"FAISS index not found at {index_dir}. Please build it first.")

    embeddings = get_embeddings()
    print(f"[Setu AI VectorStore] Loading FAISS index from {index_dir}...")
    vector_store = FAISS.load_local(
        folder_path=index_dir,
        embeddings=embeddings,
        allow_dangerous_deserialization=True
    )
    return vector_store


def get_or_create_vector_store(index_dir: str = DEFAULT_INDEX_DIR) -> FAISS:
    """
    Returns the vector store, loading from disk if available, or creating if not.
    """
    if os.path.exists(index_dir) and os.path.exists(os.path.join(index_dir, "index.faiss")):
        try:
            return load_vector_store(index_dir)
        except Exception as e:
            print(f"[Setu AI VectorStore] Failed to load existing index ({e}). Rebuilding...")
            
    return build_and_save_vector_store(index_dir=index_dir)


if __name__ == "__main__":
    vs = build_and_save_vector_store()
    print("FAISS vector store verification complete.")
