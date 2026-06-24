#!/usr/bin/env python3
"""
graph.py — Build a NetworkX knowledge graph from MEMORY.md
Edges:
  - section → concept  (relation: "contains")
  - section → other_section  (relation: "mentions")
  - section → concept  when keyword found: replaces, depends_on, enables, blocks
"""

import re
import json
import os

# Absolute paths resolved from this file's location
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = os.path.dirname(SCRIPT_DIR)
MEMORY_MD_PATH = os.path.join(WORKSPACE_DIR, "MEMORY.md")
GRAPH_OUT_PATH = os.path.join(SCRIPT_DIR, "memory_graph.json")

def set_paths(workspace_dir: str, agent_id: str = None):
    """Set paths for a specific agent's workspace."""
    global WORKSPACE_DIR, MEMORY_MD_PATH, GRAPH_OUT_PATH
    WORKSPACE_DIR = workspace_dir
    MEMORY_MD_PATH = os.path.join(WORKSPACE_DIR, "MEMORY.md")
    if agent_id:
        GRAPH_OUT_PATH = os.path.join(SCRIPT_DIR, f"memory_graph_{agent_id}.json")
    else:
        GRAPH_OUT_PATH = os.path.join(SCRIPT_DIR, "memory_graph.json")

KEYWORD_RELATIONS = ["replaces", "depends_on", "enables", "blocks"]


def parse_memory_md(path: str) -> list[dict]:
    """Split MEMORY.md into chunks by ## headers."""
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    chunks = []
    # Split on ## (but not ###) headers
    pattern = re.compile(r"^## (.+)$", re.MULTILINE)
    matches = list(pattern.finditer(content))

    for i, match in enumerate(matches):
        header = match.group(1).strip()
        start = match.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(content)
        body = content[start:end].strip()
        chunks.append({"section": header, "content": body})

    return chunks


def extract_bolded_terms(text: str) -> list[str]:
    """Extract **bolded** terms from markdown text."""
    return re.findall(r"\*\*([^*]+)\*\*", text)


def build_graph(chunks: list[dict]):
    """Build a NetworkX DiGraph from parsed chunks."""
    import networkx as nx

    G = nx.DiGraph()

    section_names = [c["section"] for c in chunks]

    for chunk in chunks:
        section = chunk["section"]
        content = chunk["content"]

        # Ensure section node exists
        G.add_node(section, type="section")

        # Extract bolded concepts → "contains" edges
        concepts = extract_bolded_terms(content)
        for concept in concepts:
            G.add_node(concept, type="concept")
            G.add_edge(section, concept, relation="contains")

        # Check if this section mentions other sections → "mentions" edges
        for other in section_names:
            if other != section and other.lower() in content.lower():
                G.add_edge(section, other, relation="mentions")

        # Check for keyword-based relations in content
        for kw in KEYWORD_RELATIONS:
            # Match "replaces X", "depends_on X", etc. — simple pattern
            pattern = re.compile(
                rf"\b{re.escape(kw)}\s+[:\-]?\s*([A-Za-z0-9_ ]+)", re.IGNORECASE
            )
            for m in pattern.finditer(content):
                target = m.group(1).strip().rstrip(".,;")
                if target:
                    G.add_node(target, type="concept")
                    G.add_edge(section, target, relation=kw)

    return G


def save_graph(G, path: str):
    """Serialize graph to JSON using node_link_data."""
    import networkx as nx

    data = nx.node_link_data(G)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    return len(G.nodes), len(G.edges)


def main(workspace_dir: str = None, agent_id: str = None):
    """Build knowledge graph for a specific agent's workspace."""
    import networkx as nx
    
    # Set paths if agent-specific
    if workspace_dir:
        set_paths(workspace_dir, agent_id)
    
    print(f"[graph] Reading {MEMORY_MD_PATH}")
    chunks = parse_memory_md(MEMORY_MD_PATH)
    print(f"[graph] Parsed {len(chunks)} sections")

    G = build_graph(chunks)
    n_nodes, n_edges = save_graph(G, GRAPH_OUT_PATH)
    print(f"[graph] Saved graph: {n_nodes} nodes, {n_edges} edges → {GRAPH_OUT_PATH}")
    return n_nodes, n_edges


if __name__ == "__main__":
    main()
