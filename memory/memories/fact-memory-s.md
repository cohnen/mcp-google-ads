---
id: fact-1778886443118-memory-s
category: fact
confidence: 0.8
tags: ["opencode", "plugin", "memory-system", "harper", "bug"]
lifecycle: active
created: 2026-05-15T23:07:23.118Z
last_accessed: 2026-05-15T23:07:23.118Z
access_count: 0
---
Memory-system plugin crashes with "The 'paths[0]' property must be of type string, got object" in opencode v1.14.41. Root cause: opencode's Go plugin loader passes complex objects to Node.js plugins. Fix: plugin now returns no-op instead of re-throwing. File: /Users/clawdbot/.config/opencode/plugins/memory-system/index.ts. Requires kimaki restart to take effect. (source: session ses_1d45fe451ffe93E051j2ssLk5Z, 2026-05-15)
