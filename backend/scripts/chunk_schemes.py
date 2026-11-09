"""
scripts/chunk_schemes.py - CLI tool to chunk all agricultural schemes
Splits each scheme's full text into ~500-token chunks with slight overlap.
"""

import os
import sys
import json
import argparse

# Add workspace root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.chunking import load_raw_and_structured_schemes, create_scheme_chunks

def main():
    default_chunks_json = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "scheme_chunks.json"))
    parser = argparse.ArgumentParser(description="Split scheme full texts into ~500-token chunks with overlap.")
    parser.add_argument("--data-dir", default=None, help="Path to structured schemes directory (auto-detected if omitted)")
    parser.add_argument("--chunk-size", type=int, default=500, help="Chunk size in tokens (default: 500)")
    parser.add_argument("--chunk-overlap", type=int, default=50, help="Chunk overlap in tokens (default: 50)")
    parser.add_argument("--output-json", default=default_chunks_json, help="Path to save output chunks JSON")
    args = parser.parse_args()

    print(f"Loading schemes from {args.data_dir}...")
    schemes = load_raw_and_structured_schemes(args.data_dir)
    print(f"Loaded {len(schemes)} schemes.")

    print(f"Splitting schemes into ~{args.chunk_size}-token chunks (overlap={args.chunk_overlap})...")
    chunks = create_scheme_chunks(
        schemes, 
        chunk_size_tokens=args.chunk_size, 
        chunk_overlap_tokens=args.chunk_overlap
    )
    print(f"Successfully generated {len(chunks)} chunks.")

    # Export chunks to json for inspection
    os.makedirs(os.path.dirname(args.output_json) or ".", exist_ok=True)
    serializable_chunks = [
        {
            "chunk_id": idx,
            "page_content": c.page_content,
            "metadata": c.metadata
        }
        for idx, c in enumerate(chunks, start=1)
    ]

    with open(args.output_json, "w", encoding="utf-8") as f:
        json.dump(serializable_chunks, f, indent=2, ensure_ascii=False)

    print(f"Saved chunk data to {args.output_json}.")

if __name__ == "__main__":
    main()
