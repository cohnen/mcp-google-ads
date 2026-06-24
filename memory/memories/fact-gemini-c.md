---
id: fact-1778002043815-gemini-c
category: fact
confidence: 1
tags: ["gemini", "hook-generator", "fix", "api-key"]
lifecycle: active
created: 2026-05-05T17:27:23.815Z
last_accessed: 2026-05-05T17:27:23.815Z
access_count: 0
---
**Gemini CLI Fixed (2026-05-05):**
- API key set in `~/.env` and `clawd/.env` as `GEMINI_API_KEY`
- Fixed spawn in hook generator to pass `env: { ...process.env }` so child process inherits the key
- Gemini CLI works (tested: `gemini "Say hello" → Hello`)
- Hook generator works end-to-end with valid quota
- Key: free tier = 1000 req/day. On 2026-05-05 quota was exhausted from repeated test failures.
- Settings file: `~/.gemini/settings.json` (empty `{}` works for API key auth)
(source: session ses_20721ce5fffezC2I7xqN2qtECs)
