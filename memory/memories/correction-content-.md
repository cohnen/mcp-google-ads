---
id: correction-1778550326818-content-
category: correction
confidence: 0.8
tags: ["content-pipeline", "nlm-hub-spoke", "seo-content", "architecture", "writing-quality", "system-fix"]
lifecycle: active
created: 2026-05-12T01:45:26.818Z
last_accessed: 2026-05-12T01:45:26.818Z
access_count: 0
---
Content Pipeline Architecture Failure (May 11 2026)

The nlm-hub-spoke skill produces unreadable articles because:
1. NLM generates wall-of-text narratives that ignore paragraph/section structure instructions
2. The skill bypasses seo-content Narrative Mode entirely — which already has correct rules for storytelling arc, varied paragraph lengths, ban on colons/em dashes/numbered sections
3. Articles should be: NLM for research only → Narrative Mode for actual writing

Fix needed: nlm-hub-spoke should use NLM to generate node summaries + key data points, then pipe that structured research into seo-content Narrative Mode for the actual article writing. Narrative Mode already enforces: no colons in headings, no numbered sections, varied paragraph lengths, MOMENT→ESCALATION→TURN→LANDING arc, ban on em dashes, zero interchangeable paragraphs.

Jai does not care about individual articles — he cares about the system being repeatable and correct. Fix the pipeline, not single outputs.
