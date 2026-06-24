#!/usr/bin/env python3
"""
indexer.py — Index MEMORY.md into ChromaDB + rebuild knowledge graph
- Uses sentence-transformers all-MiniLM-L6-v2
- UPSERT only (never add) to avoid stale data
- Cleans up orphan IDs if chunk count decreased
- Writes heartbeat-state.json with sync status
"""

import os
import re
import json
import hashlib
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = os.path.dirname(SCRIPT_DIR)
MEMORY_MD_PATH = os.path.join(WORKSPACE_DIR, "MEMORY.md")
CHROMA_DB_PATH = os.path.join(SCRIPT_DIR, "chroma_db")
HEARTBEAT_PATH = os.path.join(WORKSPACE_DIR, "memory", "heartbeat-state.json")


def parse_chunks(path: str) -> list[dict]:
    """Parse MEMORY.md into chunks by ## headers."""
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    chunks = []
    pattern = re.compile(r"^## (.+)$", re.MULTILINE)
    matches = list(pattern.finditer(content))

    for i, match in enumerate(matches):
        header = match.group(1).strip()
        start = match.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(content)
        body = content[start:end].strip()
        chunk_id = f"section_{i:04d}_{re.sub(r'[^a-z0-9]', '_', header.lower())}"
        chunks.append({"id": chunk_id, "section": header, "content": body})

    return chunks


def compute_hash(path: str) -> str:
    """Compute SHA-256 of file, return first 12 chars."""
    sha = hashlib.sha256()
    with open(path, "rb") as f:
        sha.update(f.read())
    return sha.hexdigest()[:12]


def index_chunks(chunks: list[dict], agent_id: str = None) -> int:
    """Index chunks into ChromaDB using UPSERT. Returns chunk count."""
    import chromadb
    from ollama_ef import generate_embeddings

    # Pre-compute embeddings with Ollama (fully local, no API keys)
    print("[indexer] Generating embeddings with Ollama nomic-embed-text...")
    documents = [c["content"] for c in chunks]
    embeddings = generate_embeddings(documents)
    print(f"[indexer] Generated {len(embeddings)} embeddings (dim={len(embeddings[0])})")

    client = chromadb.PersistentClient(path=CHROMA_DB_PATH)

    # Get or create collection (use agent_id if provided, else default)
    collection_name = agent_id if agent_id else "memory_chunks"
    try:
        collection = client.get_collection(name=collection_name)
    except Exception:
        collection = client.create_collection(
            name=collection_name,
            metadata={"hnsw:space": "l2"},
        )

    if not chunks:
        print("[indexer] No chunks to index")
        return 0

    ids = [c["id"] for c in chunks]
    metadatas = [{"section": c["section"]} for c in chunks]

    # UPSERT — safe for reruns (with pre-computed embeddings)
    collection.upsert(ids=ids, documents=documents, metadatas=metadatas, embeddings=embeddings)
    print(f"[indexer] Upserted {len(chunks)} chunks into ChromaDB")

    # Clean up orphan IDs (if chunk count decreased)
    try:
        existing = collection.get(include=[])
        existing_ids = set(existing["ids"])
        new_ids = set(ids)
        orphans = existing_ids - new_ids
        if orphans:
            collection.delete(ids=list(orphans))
            print(f"[indexer] Removed {len(orphans)} orphan chunks: {orphans}")
    except Exception as e:
        print(f"[indexer] Warning: could not clean orphans: {e}")

    return len(chunks)


def write_heartbeat(md_hash: str, n_chunks: int, n_nodes: int, n_edges: int):
    """Write heartbeat-state.json with sync status."""
    state = {
        "memorySync": {
            "memoryMdHash": md_hash,
            "chromadbChunks": n_chunks,
            "graphNodes": n_nodes,
            "graphEdges": n_edges,
            "lastSync": datetime.now(timezone.utc).isoformat(),
            "status": "synced",
        }
    }
    os.makedirs(os.path.dirname(HEARTBEAT_PATH), exist_ok=True)
    with open(HEARTBEAT_PATH, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=2)
    print(f"[indexer] Heartbeat written to {HEARTBEAT_PATH}")


def main(agent_id: str = None, workspace_dir: str = None):
    """Main indexer function.
    
    Args:
        agent_id: Optional agent identifier for separate collection
        workspace_dir: Optional workspace path (defaults to parent of vector_memory)
    """
    global MEMORY_MD_PATH, WORKSPACE_DIR, HEARTBEAT_PATH
    
    if workspace_dir:
        WORKSPACE_DIR = workspace_dir
        MEMORY_MD_PATH = os.path.join(WORKSPACE_DIR, "MEMORY.md")
        HEARTBEAT_PATH = os.path.join(WORKSPACE_DIR, "memory", "heartbeat-state.json")
    
    print(f"[indexer] Starting — reading {MEMORY_MD_PATH}")
    print(f"[indexer] Agent: {agent_id or 'default'}")

    # Parse MEMORY.md
    chunks = parse_chunks(MEMORY_MD_PATH)
    print(f"[indexer] Found {len(chunks)} sections")

    # Compute hash
    md_hash = compute_hash(MEMORY_MD_PATH)
    print(f"[indexer] MEMORY.md hash: {md_hash}")

    # Index into ChromaDB
    n_chunks = index_chunks(chunks, agent_id)

    # Rebuild knowledge graph (agent-specific)
    from graph import main as build_graph
    n_nodes, n_edges = build_graph(workspace_dir, agent_id)

    # Run memory linting to generate digest and check freshness/contradictions
    try:
        from lint_memory import lint_memory_files
        print(f"[indexer] Running wiki lint on memory files...")
        claims, issues = lint_memory_files()
        if issues:
            print(f"[indexer] Found {len(issues)} wiki issues (check lint output for details).")
            # Write issues to a log file
            with open(os.path.join(WORKSPACE_DIR, "memory", "lint_issues.log"), "w", encoding="utf-8") as f:
                f.write("\n".join(issues))
        
        # Digest generation is handled within lint_memory.py if run as __main__,
        # but we should ensure it runs here too.
        digest_path = os.path.join(SCRIPT_DIR, "memory_digest.json")
        digest_claims = []
        for cid, entries in claims.items():
            sorted_entries = sorted(entries, key=lambda x: str(x.get("updatedAt", "")), reverse=True)
            primary = sorted_entries[0]
            texts = {e["text"].strip().lower() for e in entries}
            statuses = {e["status"] for e in entries}
            is_contradicted = len(texts) > 1 or len(statuses) > 1
            digest_claims.append({
                "id": primary["id"],
                "text": primary["text"],
                "status": primary["status"],
                "updatedAt": primary["updatedAt"],
                "freshness": primary["freshness"]["level"],
                "isContradicted": is_contradicted,
                "paths": list(set([e["path"] for e in entries]))
            })
        with open(digest_path, "w", encoding="utf-8") as f:
            json.dump({"claims": digest_claims}, f, indent=2)
        print(f"[indexer] Saved {len(digest_claims)} claims to memory_digest.json")
    except Exception as e:
        print(f"[indexer] Warning: could not run memory linting: {e}")

    # Write heartbeat
    write_heartbeat(md_hash, n_chunks, n_nodes, n_edges)

    print(f"[indexer] Done. chunks={n_chunks}, nodes={n_nodes}, edges={n_edges}")


if __name__ == "__main__":
    main()
