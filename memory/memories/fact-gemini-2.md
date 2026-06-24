---
id: fact-1777943062659-gemini-2
category: fact
confidence: 0.9
tags: ["memex", "gemini", "api-key", "summarization"]
lifecycle: active
created: 2026-05-05T01:04:22.659Z
last_accessed: 2026-05-05T01:04:22.659Z
access_count: 0
---
Gemini 2.5 Flash API key (AIzaSyA9kz2FrJObjeJrBxk0C1g9hM3Joc5L818) works for memex nightly summarization. Tested 2026-05-05. Key is free-tier Google AI Studio. Set via MEMEX_GEMINI_KEY env var or hardcoded as default in summarize.ts. Gemini output is ~2x richer than gemma4:e4b local (5149 vs 2723 chars), preserves specific data (session IDs, Discord links, dollar amounts, exact counts). Made default provider (MEMEX_SUMMARIZE_PROVIDER=gemini) with Ollama fallback.
