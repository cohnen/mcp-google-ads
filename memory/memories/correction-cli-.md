---
id: correction-1777654928501-gog-cli-
category: correction
confidence: 1
tags: ["gog", "email", "cli", "kaizen", "pipeline"]
lifecycle: active
created: 2026-05-01T17:02:08.501Z
last_accessed: 2026-05-01T17:02:08.501Z
access_count: 0
---
gog CLI is installed at ~/.local/bin/gog (not in default PATH). It was authenticated by Jairo with Gmail send scope. When looking for CLI tools, always search ~/.local/bin/ and run `find /Users/clawdbot/.local/bin -name "*tool*"` before declaring a tool missing. The kaizen-pipeline.sh script references gog for email sending. GOG_KEYRING_PASSWORD=Kestrel is the env var for keyring access.
