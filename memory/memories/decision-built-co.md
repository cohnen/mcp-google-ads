---
id: decision-1777942863937-built-co
category: decision
confidence: 0.8
tags: ["memory-system", "plugin", "correction-detection", "frustration-detection"]
lifecycle: active
created: 2026-05-05T01:01:03.937Z
last_accessed: 2026-05-05T01:01:03.937Z
access_count: 0
---
Built correction + frustration detection into memory-system plugin (index.ts messages.transform hook). When user messages match correction patterns ("I told you", "why are you still", "stop doing") or frustration patterns (profanity, "this is broken", "useless"), the plugin injects a <system-memory-alert> into the message telling the agent to memory_write BEFORE responding. Pure pattern matching, no external API calls. Compiled to dist/index.js, copied to index.js root. Takes effect on next opencode server restart. (source: session ses_21739a810ffewEnzA5VpFdcYxx, May 4 2026)
