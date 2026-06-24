#!/usr/bin/env python3
"""
Multi-agent memory indexer - indexes all agent workspaces into separate ChromaDB collections
Run from /Users/clawdbot/clawd/vector_memory/
Usage: python3 index_all_agents.py
"""

import os
import sys
import json
from pathlib import Path

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = "/Users/clawdbot/clawd/workspace"

# Agents that need full memory
# Note: chief-of-staff uses /Users/clawdbot/clawd (main workspace)
AGENTS = {
    "chief-of-staff": "/Users/clawdbot/clawd",
    "thegptshop-ceo": "/Users/clawdbot/clawd/workspace/thegptshop-ceo",
    "aiwithjai-ceo": "/Users/clawdbot/clawd/workspace/aiwithjai-ceo",
    "archie": "/Users/clawdbot/clawd/workspace/archie",
    "zoho-books-receipts": "/Users/clawdbot/clawd/workspace/zoho-books-receipts",
    "nomadix-po": "/Users/clawdbot/clawd/workspace/nomadix-po",
    "muse-smm": "/Users/clawdbot/clawd/workspace/muse-smm",
    "teyoapa": "/Users/clawdbot/clawd/workspace/teyoapa",
    "nomadixgear": "/Users/Shared/nomadixgear",
}

def index_agent(agent_id, workspace):
    """Index a single agent's memory."""
    memory_path = os.path.join(workspace, "MEMORY.md")
    
    if not os.path.exists(memory_path):
        print(f"[{agent_id}] No MEMORY.md at {memory_path}, skipping")
        return False
    
    print(f"[{agent_id}] Indexing {memory_path}...")
    
    # Run the indexer with agent-specific workspace
    import indexer
    indexer.main(agent_id=agent_id, workspace_dir=workspace)
    
    return True

def main():
    print("=== Multi-Agent Memory Indexer ===")
    print(f"Agents: {list(AGENTS.keys())}")
    print()
    
    results = {}
    for agent_id, workspace in AGENTS.items():
        try:
            results[agent_id] = index_agent(agent_id, workspace)
        except Exception as e:
            print(f"[{agent_id}] ERROR: {e}")
            import traceback
            traceback.print_exc()
            results[agent_id] = False
    
    print()
    print("=== Results ===")
    for agent_id, success in results.items():
        status = "✅" if success else "❌"
        print(f"{status} {agent_id}")

if __name__ == "__main__":
    main()
