---
id: decision-1778540018957-aeo-skil
category: decision
confidence: 0.8
tags: ["aeo", "ai-seo", "skills", "pipeline", "blog-publish-pipeline", "content-strategy"]
lifecycle: active
created: 2026-05-11T22:53:38.957Z
last_accessed: 2026-05-11T22:53:38.957Z
access_count: 0
---
AEO skill architecture restructured. `ai-seo` stripped to audit-only (visibility audits, verification loops, monitoring). AEO content generation intelligence (first-party data requirement, legibility audit, platform data map, knowledge base entry format) merged into `blog-publish-pipeline` Step 1. New evergreen file `first-party-data.md` added to brand-assets for proprietary data inventory. `seo-content` Phase 6 now flags first-party data gaps for downstream AEO. `article-generator` passes first-party-data.md path to sub-skills. Key insight from James Cadwallader (Profound CEO, Sequoia podcast): each AI platform has different data diets (ChatGPT→Reddit/LinkedIn, Gemini→YouTube, Grok→X, Claude→real-time web). Content must live WHERE the AI feeds, not just on your blog. First-party data is the only sustainable competitive advantage for AI citation.
