---
id: fact-1778018651115-hook-gen
category: fact
confidence: 1
tags: ["hook-generator", "fix", "openrouter", "gemini"]
lifecycle: active
created: 2026-05-05T22:04:11.115Z
last_accessed: 2026-05-05T22:04:11.115Z
access_count: 0
---
**Hook Generator Fixed — OpenRouter API (2026-05-05):**
- Modified `generate-hooks-unified.js` to route through OpenRouter API (google/gemini-2.5-flash) when OPENROUTER_API_KEY is in env, falls back to Gemini CLI when not.
- Files changed: `scripts/generate-hooks-unified.js` (added `buildHookPrompt`, `generateHooksViaAPI`, `parseHooksFromText`, `generateHooksViaGeminiCLI`)
- Keys needed in `~/.env`: GEMINI_API_KEY + OPENROUTER_API_KEY
- Also in `clawd/.env`: same keys
- Also in `hook-generator-openclaw/.env`: OPENROUTER_API_KEY (for dotenv `../.env` loading from generate.sh)
- Gemini CLI quota exhaustion no longer blocks hook generation
- Tested end-to-end: 92/100 hooks generated successfully
(source: session ses_20721ce5fffezC2I7xqN2qtECs)
