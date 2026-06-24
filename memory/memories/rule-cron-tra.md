---
id: rule-1778275275060-cron-tra
category: rule
confidence: 0.8
tags: ["crons", "tracking", "rule", "memory"]
lifecycle: active
created: 2026-05-08T21:21:15.060Z
last_accessed: 2026-05-08T21:21:15.060Z
access_count: 0
---
CRON TRACKING RULE: Every cron task creation, deletion, or edit MUST be logged to memory immediately with: task ID, schedule, purpose, and why the change was made. This includes both intentional changes and accidental ones. Also commit the memory file to git so there's a history trail.
