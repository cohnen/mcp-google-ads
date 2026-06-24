---
name: auto-memory
description: "Injects dynamic memory context into agent bootstrap files before each session"
metadata: { "openclaw": { "emoji": "", "events": ["agent:bootstrap"], "requires": { "config": ["workspace.dir"] } } }

# Auto-Memory Hook
Runs auto_retrieve.py before each agent bootstrap and injects the result as MEMORY-CONTEXT.md into the bootstrap files. Makes memory retrieval mandatory at the infrastructure level — the agent cannot skip what is already in context.

## What It Does
1. Reads the last user message from bootstrapFiles context (if available)
2. Runs vector_memory/auto_retrieve.py with that query
3. Writes result to memory/MEMORY-CONTEXT.md
4. Injects MEMORY-CONTEXT.md into context.bootstrapFiles

## Requirements
- workspace.dir must be configured
- vector_memory/venv must be set up (run vector_memory/setup.sh)
- MEMORY.md must be indexed (run vector_memory/indexer.py)