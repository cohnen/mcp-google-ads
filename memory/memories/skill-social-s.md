---
id: skill-1778094015981-social-s
category: skill
confidence: 0.9
tags: ["social-media", "sop", "trending", "content-cycle"]
lifecycle: active
created: 2026-05-06T19:00:15.981Z
last_accessed: 2026-05-06T19:00:15.981Z
access_count: 0
---
SOCIAL SUGGESTION CYCLE SOP: 1) Fetch HN top stories via Firebase API (curl topstories.json, then fetch each item). 2) Fetch Reddit hot via JSON API with User-Agent header (r/technology, r/artificial, r/startups). 3) X trending via bird CLI (bird news) if authenticated. 4) Rank by engagement velocity x shareability x audience relevance. 5) Save to workspace/buzz-smm/social-suggestions.md. 6) Draft top picks into drafts/ folder. bird CLI auth may not always be available for X trending.
