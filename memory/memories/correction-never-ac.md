---
id: correction-1778296171441-never-ac
category: correction
confidence: 0.8
tags: ["zoho", "api", "cli", "tools"]
lifecycle: active
created: 2026-05-09T03:09:31.441Z
last_accessed: 2026-05-09T03:09:31.441Z
access_count: 0
---
NEVER access Zoho APIs directly via fetch/raw HTTP. There is a CLI at /Users/Shared/nomadixgear/bookkeeping/zoho-books-cli.js that handles auth, tokens, and API calls. USE THE CLI. This is the same class of mistake as the X API incident - using raw API calls when a purpose-built CLI already exists.
