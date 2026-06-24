#!/usr/bin/env python3
"""
auto_retrieve.py — Combined semantic + graph memory retrieval
Usage:
  python3 auto_retrieve.py "query"          # Full retrieval
  python3 auto_retrieve.py --status         # Sync health check
  python3 auto_retrieve.py --compact "query" # Token-efficient output
"""

import os
import sys
import json
import argparse
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = os.path.dirname(SCRIPT_DIR)
CHROMA_DB_PATH = os.path.join(SCRIPT_DIR, "chroma_db")
GRAPH_PATH = os.path.join(SCRIPT_DIR, "memory_graph.json")
HEARTBEAT_PATH = os.path.join(WORKSPACE_DIR, "memory", "heartbeat-state.json")
MEMORY_MD_PATH = os.path.join(WORKSPACE_DIR, "MEMORY.md")
DISTANCE_THRESHOLD = 400.0  # nomic-embed-text L2 distances (0-1000+ range)


def read_heartbeat() -> dict:
    """Read heartbeat-state.json."""
    if not os.path.exists(HEARTBEAT_PATH):
        return {}
    with open(HEARTBEAT_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def compute_hash(path: str) -> str:
    """Compute SHA-256 of file, return first 12 chars."""
    import hashlib
    sha = hashlib.sha256()
    with open(path, "rb") as f:
        sha.update(f.read())
    return sha.hexdigest()[:12]


def is_in_sync() -> tuple[bool, dict]:
    """Check if MEMORY.md hash matches heartbeat."""
    hb = read_heartbeat()
    sync_info = hb.get("memorySync", {})
    if not sync_info:
        return False, {}

    current_hash = compute_hash(MEMORY_MD_PATH)
    stored_hash = sync_info.get("memoryMdHash", "")
    in_sync = current_hash == stored_hash
    return in_sync, sync_info


def vector_search(query: str, n: int = 5) -> list[dict]:
    """Query ChromaDB for semantic matches. LAZY IMPORTS."""
    import chromadb
    from ollama_ef import generate_embedding

    # Generate query embedding with Ollama
    query_embedding = generate_embedding(query)

    client = chromadb.PersistentClient(path=CHROMA_DB_PATH)

    try:
        collection = client.get_collection(name="memory_chunks")
    except Exception:
        return []

    count = collection.count()
    if count == 0:
        return []

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(n, count),
        include=["documents", "metadatas", "distances"],
    )

    hits = []
    if results and results["ids"] and results["ids"][0]:
        for i, _ in enumerate(results["ids"][0]):
            distance = results["distances"][0][i]
            if distance <= DISTANCE_THRESHOLD:
                section = results["metadatas"][0][i].get("section", "Unknown")
                doc = results["documents"][0][i]
                hits.append({"section": section, "snippet": doc[:200], "distance": distance})
    return hits


def graph_search(query: str, n: int = 5) -> list[dict]:
    """Query NetworkX graph for related nodes. LAZY IMPORTS."""
    if not os.path.exists(GRAPH_PATH):
        return []

    # LAZY IMPORT
    import networkx as nx

    with open(GRAPH_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    G = nx.node_link_graph(data)

    # Stop words to ignore
    STOP_WORDS = {
        "the", "for", "are", "was", "were", "what", "with", "that", "this",
        "from", "have", "has", "had", "will", "would", "could", "should",
        "how", "why", "when", "where", "who", "and", "but", "not", "all",
        "any", "can", "its", "our", "your", "their", "about", "into", "more"
    }
    # Min 5 chars + stop word filter
    query_words = [
        w.lower() for w in query.split()
        if len(w) >= 5 and w.lower() not in STOP_WORDS
    ]
    if not query_words:
        query_words = [query.lower()]

    matched_nodes = set()
    for node in G.nodes():
        node_lower = str(node).lower()
        # Match if ANY query word appears in the node label
        if any(word in node_lower for word in query_words):
            matched_nodes.add(node)

    results = []
    for node in matched_nodes:
        neighbors = list(G.successors(node))
        # Also pull in predecessors (what points TO this node)
        predecessors = list(G.predecessors(node))
        all_related = list(set(neighbors + predecessors))[:6]
        results.append({"node": node, "related": all_related})
        if len(results) >= n:
            break

    return results


def format_status(sync_info: dict, in_sync: bool) -> str:
    """Format sync status output."""
    status = sync_info.get("status", "unknown")
    last_sync = sync_info.get("lastSync", "never")
    n_chunks = sync_info.get("chromadbChunks", 0)
    n_nodes = sync_info.get("graphNodes", 0)
    n_edges = sync_info.get("graphEdges", 0)
    md_hash = sync_info.get("memoryMdHash", "n/a")

    if not in_sync:
        sync_label = "⚠️ OUT_OF_SYNC"
    else:
        sync_label = "✅ synced"

    lines = [
        f"## Memory Sync Status",
        f"**Status:** {sync_label}",
        f"**Last Sync:** {last_sync}",
        f"**MEMORY.md Hash (indexed):** {md_hash}",
        f"**ChromaDB Chunks:** {n_chunks}",
        f"**Graph Nodes:** {n_nodes} | **Graph Edges:** {n_edges}",
    ]

    if not in_sync:
        lines.append("")
        lines.append("### ⚠️ MEMORY OUT OF SYNC — re-index needed!")
        lines.append("Run: `vector_memory/venv/bin/python3 vector_memory/indexer.py`")

    return "\n".join(lines)


def format_full(query: str, vector_hits: list, graph_hits: list, sync_info: dict, in_sync: bool) -> str:
    """Format full retrieval output."""
    last_sync = sync_info.get("lastSync", "never")
    sync_label = "synced" if in_sync else "OUT_OF_SYNC"

    lines = [
        f"## Auto-Retrieved Memory Context",
        f"**Sync Status:** {sync_label} | Last sync: {last_sync}",
        "",
    ]
    
    # Check for memory claims from digest
    digest_path = os.path.join(SCRIPT_DIR, "memory_digest.json")
    if os.path.exists(digest_path):
        try:
            with open(digest_path, "r", encoding="utf-8") as f:
                digest = json.load(f)
                claims = digest.get("claims", [])
                
                # Simple keyword matching on claim text or ID against query
                query_words = [w.lower() for w in query.split() if len(w) > 3]
                matched_claims = []
                for c in claims:
                    c_text = f"{c.get('id', '')} {c.get('text', '')}".lower()
                    if any(qw in c_text for qw in query_words) or (len(query_words) == 0 and query.lower() in c_text):
                        matched_claims.append(c)
                
                if matched_claims:
                    lines.append(f"### Relevant Claims (Structured Memory)")
                    for c in matched_claims[:5]:
                        flags = []
                        if c.get("freshness") in ["aging", "stale"]:
                            flags.append(f"⚠️ {c.get('freshness').upper()}")
                        if c.get("isContradicted"):
                            flags.append("❌ CONTRADICTED")
                        flag_str = f" [{' '.join(flags)}]" if flags else ""
                        lines.append(f"- **{c.get('id')}**: {c.get('text')} (Status: {c.get('status')}){flag_str} [Updated: {c.get('updatedAt')}]")
                    lines.append("")
        except Exception:
            pass

    lines.append(f"### Vector Search ({len(vector_hits)} chunks)")

    if vector_hits:
        for h in vector_hits:
            lines.append(f"- **[{h['section']}]** {h['snippet'][:200]}...")
    else:
        lines.append("- No vector results found")

    lines.append("")
    lines.append(f"### Knowledge Graph ({len(graph_hits)} nodes)")

    if graph_hits:
        for h in graph_hits:
            related = ", ".join(str(r) for r in h["related"]) if h["related"] else "(no connections)"
            lines.append(f"- **{h['node']}** → {related}")
    else:
        lines.append("- No graph results found")

    if not in_sync:
        lines.append("")
        lines.append("### ⚠️ MEMORY OUT OF SYNC — re-index needed!")

    return "\n".join(lines)


def format_compact(sync_info: dict, in_sync: bool) -> str:
    """Compact status for token-constrained contexts."""
    last_sync = sync_info.get("lastSync", "never")
    n_chunks = sync_info.get("chromadbChunks", 0)
    n_nodes = sync_info.get("graphNodes", 0)

    if in_sync:
        return f"**Memory:** ✅ synced | {n_chunks} chunks | {n_nodes} graph nodes | last: {last_sync}"
    else:
        return f"**Memory:** ⚠️ OUT_OF_SYNC | last indexed: {last_sync} | run indexer.py to fix"


def main():
    parser = argparse.ArgumentParser(description="Auto-retrieve memory context")
    parser.add_argument("query", nargs="?", help="Search query")
    parser.add_argument("--status", action="store_true", help="Show sync health only")
    parser.add_argument("--compact", action="store_true", help="Token-efficient output")
    parser.add_argument("--n", type=int, default=5, help="Number of results per source")
    args = parser.parse_args()

    in_sync, sync_info = is_in_sync()

    # --status mode
    if args.status:
        if args.compact:
            print(format_compact(sync_info, in_sync))
        else:
            print(format_status(sync_info, in_sync))
        return

    # Query mode
    query = args.query
    if not query:
        parser.print_help()
        sys.exit(1)

    if args.compact:
        # Compact: status line + top vector hit only
        hits = vector_search(query, n=1)
        status_line = format_compact(sync_info, in_sync)
        result_line = f"**Top match:** {hits[0]['section']} — {hits[0]['snippet'][:100]}" if hits else "No matches found"
        print(f"{status_line}\n{result_line}")
        return

    # Full mode
    vector_hits = vector_search(query, n=args.n)
    graph_hits = graph_search(query, n=args.n)
    print(format_full(query, vector_hits, graph_hits, sync_info, in_sync))


if __name__ == "__main__":
    main()
