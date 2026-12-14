"""
backend/vector_store.py - FAISS index creation, persistence, and loading for Setu AI.
"""

import os
import sys
import warnings
from typing import Optional, List

warnings.filterwarnings("ignore", category=DeprecationWarning, module="langchain_community")
try:
    import faiss
except Exception:
    faiss = None
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

# Ensure root directory is accessible
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.embeddings import get_embeddings

def _resolve_default_index_dir() -> str:
    backend_faiss = os.path.abspath(os.path.join(os.path.dirname(__file__), "data", "faiss_index"))
    root_faiss = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "faiss_index"))
    return backend_faiss if os.path.exists(backend_faiss) else root_faiss

DEFAULT_INDEX_DIR = _resolve_default_index_dir()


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
        from backend.chunking import load_raw_and_structured_schemes, create_scheme_chunks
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

    # Synchronize cached instance in retriever module
    try:
        import backend.retriever as retriever_module
        retriever_module._CACHED_VECTOR_STORE = vector_store
    except Exception:
        pass
    
    return vector_store


def load_vector_store(index_dir: str = DEFAULT_INDEX_DIR) -> FAISS:
    """
    Loads an existing FAISS index from disk using an embedding function whose
    vector dimension matches the saved FAISS index (preventing dimension mismatch or external API 404s).
    """
    index_path = os.path.join(index_dir, "index.faiss")
    if not os.path.exists(index_dir) or not os.path.exists(index_path):
        raise FileNotFoundError(f"FAISS index not found at {index_dir}. Please build it first.")

    use_offline_embeddings = False
    try:
        import faiss
        raw_idx = faiss.read_index(index_path)
        if raw_idx.d == 1536:
            use_offline_embeddings = True
    except Exception:
        use_offline_embeddings = True

    embeddings = get_embeddings(force_offline=use_offline_embeddings)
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


def add_documents_to_vector_store(
    chunks: List[Document],
    index_dir: str = DEFAULT_INDEX_DIR
) -> FAISS:
    """
    Incrementally embeds and adds new scheme chunks to the existing FAISS index,
    saves the updated index to disk, and updates the in-memory cache.
    """
    if not chunks:
        return get_or_create_vector_store(index_dir)

    vector_store = get_or_create_vector_store(index_dir)
    vector_store.add_documents(chunks)
    os.makedirs(index_dir, exist_ok=True)
    vector_store.save_local(index_dir)
    print(f"[Setu AI VectorStore] Successfully added {len(chunks)} new chunks to FAISS index.")

    try:
        import backend.retriever as retriever_module
        retriever_module._CACHED_VECTOR_STORE = vector_store
    except Exception:
        pass

    return vector_store


if __name__ == "__main__":
    vs = build_and_save_vector_store()
    print("FAISS vector store verification complete.")
