"""
scripts/build_vector_store.py - Command line utility to build and save FAISS index
"""

import os
import sys
import argparse

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.vector_store import build_and_save_vector_store, DEFAULT_INDEX_DIR

def main():
    parser = argparse.ArgumentParser(description="Build FAISS vector store for Setu AI schemes.")
    parser.add_argument("--index-dir", default=DEFAULT_INDEX_DIR, help="Directory to save the FAISS index")
    parser.add_argument("--force-rebuild", action="store_true", default=True, help="Force rebuild the index")
    args = parser.parse_args()

    print("=== Building Setu AI FAISS Vector Store ===")
    vs = build_and_save_vector_store(index_dir=args.index_dir, force_rebuild=args.force_rebuild)
    print(f"Build completed successfully! Index stored at: {args.index_dir}")

if __name__ == "__main__":
    main()
