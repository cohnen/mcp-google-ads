---
id: decision-1778342122643-added-na
category: decision
confidence: 0.8
tags: ["seo-content", "narrative-mode", "pipeline", "skill", "writing"]
lifecycle: active
created: 2026-05-09T15:55:22.643Z
last_accessed: 2026-05-09T15:55:22.643Z
access_count: 0
---
Added Narrative Mode to /seo-content skill (was 386 lines, now 529). Three modes: SEO single, SEO programmatic, Narrative. Narrative mode workflow: N1 Load Research → N2 Storyline Strategy (moment/escalation/turn/landing, user approves before writing) → N3 Generate Hooks (uses hook-generator-openclaw for title + section subtitles) → N4 Write Sections (varying rhythm, anti-slop) → N5 Humanize (existing + narrative checks). Anti-slop rules: NO colons in headings, NO numbered frameworks, NO generic subtitles, sections must vary in length. Pipeline v2: NLM research → /seo-content narrative mode → kimaki subagent → publishable article. No Claude API needed. (source: session ses_1f32d1d2cffe4sNlCPQ1sKwPyh, 2026-05-09)
