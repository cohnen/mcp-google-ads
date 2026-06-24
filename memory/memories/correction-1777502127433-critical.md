---
id: correction-1777502127433-critical
category: correction
confidence: 0.8
tags: ["blog", "wordpress", "publishing", "correction", "seo", "aeo", "formatting"]
lifecycle: active
created: 2026-04-29T22:35:27.433Z
last_accessed: 2026-04-29T22:35:27.433Z
access_count: 0
---
CRITICAL BLOG PUBLISHING FAILURES (Apr 28):
1. MARKUP IN PROD: Never push raw Markdown to WordPress `content` field. It must be parsed to HTML first, otherwise users see raw asterisks/hashes.
2. AEO IMAGES: Images/infographics are IRRELEVANT for AEO (Structured/SEO) articles. Do not waste time/money generating or attaching images to AEO versions. Visuals belong ONLY in the Human/Narrative Deep Dives.
3. DEEP DIVE VS NARRATIVE: A short narrative is NOT a Deep Dive. A Deep Dive requires expanding the narrative with heavy data, specific frameworks (like "The 30% Rule"), comparative tiers, and a full story arc. Short narratives are just social teasers.
4. SCHEMA STRIPPING: WordPress REST API strips `<script type="application/ld+json">` from the content body for security. FAQ Schema must be added as visible HTML AND injected via the SEO plugin's metadata, not just appended as a script tag.
Do not waste Jairo's time claiming a post is ready if it violates these 4 rules.
