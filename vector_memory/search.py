#!/usr/bin/env python3
"""
search.py — Semantic search over ChromaDB memory_chunks
Uses Ollama nomic-embed-text for embeddings (fully local, no API keys)
Usage: python3 search.py "your query" [--n 5]
"""

import os
import sys
import argparse

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
CHROMA_DB_PATH = os.path.join(SCRIPT_DIR, "chroma_db")
DISTANCE_THRESHOLD = 400.0  # nomic-embed-text L2 distances (0-1000+ range)


def search(query: str, n: int = 5) -> list[dict]:
    """Query ChromaDB for semantic matches. LAZY IMPORTS."""
    import chromadb
    from ollama_ef import generate_embedding

    # Generate query embedding with Ollama
    query_embedding = generate_embedding(query)

    client = chromadb.PersistentClient(path=CHROMA_DB_PATH)

    try:
        collection = client.get_collection(name="memory_chunks")
    except Exception:
        print("[search] ChromaDB collection not found. Run indexer.py first.")
        return []

    count = collection.count()
    if count == 0:
        print("[search] Collection is empty. Run indexer.py first.")
        return []

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(n, count),
        include=["documents", "metadatas", "distances"],
    )

    hits = []
    if results and results["ids"] and results["ids"][0]:
        for i, doc_id in enumerate(results["ids"][0]):
            distance = results["distances"][0][i]
            if distance <= DISTANCE_THRESHOLD:
                section = results["metadatas"][0][i].get("section", "Unknown")
                doc = results["documents"][0][i]
                hits.append(
                    {
                        "section": section,
                        "snippet": doc[:200],
                        "distance": distance,
                    }
                )
    return hits


def main():
    parser = argparse.ArgumentParser(description="Semantic search over MEMORY.md")
    parser.add_argument("query", help="Search query")
    parser.add_argument("--n", type=int, default=5, help="Number of results")
    args = parser.parse_args()

    hits = search(args.query, args.n)

    if not hits:
        print("No relevant results found.")
        return

    print(f"\n=== Memory Search: '{args.query}' ({len(hits)} results) ===\n")
    for hit in hits:
        print(f"[{hit['section']}] (dist={hit['distance']:.3f})")
        print(f"  {hit['snippet']}")
        print()


if __name__ == "__main__":
    main()
