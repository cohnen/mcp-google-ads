---
id: decision-1776997121078-removed-
category: decision
confidence: 0.95
tags: ["hermes", "fix", "gateway", "cron", "launchd"]
lifecycle: active
created: 2026-04-24T02:18:41.078Z
last_accessed: 2026-04-24T02:18:41.078Z
access_count: 0
---
Removed duplicate Hermes gateway keepalive. The cron job `* * * * * pgrep -f 'hermes gateway run' || hermes gateway run` was fighting with launchd plist `ai.hermes.gateway` causing duplicate processes and Discord token conflicts. Cron entry removed 2026-04-24. Launchd plist is the sole restart mechanism now. (source: session ses_242c6ff96ffeo1mOUpdAo021hw, Jairo directive)
