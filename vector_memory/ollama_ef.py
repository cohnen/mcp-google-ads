#!/usr/bin/env python3
"""
ollama_ef.py — Ollama embedding function for ChromaDB
Uses local Ollama API (nomic-embed-text) instead of OpenAI/sentence-transformers
"""

import urllib.request
import json


def generate_embedding(text, model="nomic-embed-text", host="http://localhost:11434"):
    """Generate a single embedding via Ollama API."""
    payload = json.dumps({
        "model": model,
        "prompt": text,
    }).encode("utf-8")

    req = urllib.request.Request(
        f"{host}/api/embeddings",
        data=payload,
        headers={"Content-Type": "application/json"},
    )

    with urllib.request.urlopen(req, timeout=30) as resp:
        result = json.loads(resp.read().decode("utf-8"))
        return result["embedding"]


def generate_embeddings(texts, model="nomic-embed-text", host="http://localhost:11434"):
    """Generate embeddings for a list of texts via Ollama API."""
    return [generate_embedding(t, model, host) for t in texts]


class OllamaEmbeddingFunction:
    """ChromaDB-compatible embedding function using Ollama API."""

    def __init__(self, model="nomic-embed-text", host="http://localhost:11434"):
        self.model = model
        self.host = host

    def _embed(self, texts):
        """Generate embeddings for a list of texts via Ollama API."""
        return generate_embeddings(texts, self.model, self.host)

    def __call__(self, input):
        """ChromaDB calls this with a list of texts."""
        return self._embed(input)

    def embed(self, input):
        """Alias for __call__ — some ChromaDB versions use this."""
        return self._embed(input)
