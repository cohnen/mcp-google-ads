---
id: correction-1777422089188-opencode
category: correction
confidence: 0.8
tags: ["opencode", "memory-plugin", "bug-fix"]
lifecycle: active
created: 2026-04-29T00:21:29.188Z
last_accessed: 2026-04-29T00:21:29.188Z
access_count: 0
---
opencode plugin loader had `paths[0]` type error on every project (memory-system plugin). Root cause: brew opencode 1.4.10 was 11 versions behind npm (1.14.29). Fixed by installing opencode-ai@latest via npm and symlinking to /opt/homebrew/bin/opencode. Brew formula was stale. (source: session ses_229ccbc4affeehTmEnikAvwnvj, 2026-04-28)
