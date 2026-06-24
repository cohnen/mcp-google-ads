#!/bin/bash
cd "$(dirname "$0")"
python3 -m venv venv
venv/bin/pip install sentence-transformers chromadb networkx
echo "Setup complete. Run: venv/bin/python indexer.py"
