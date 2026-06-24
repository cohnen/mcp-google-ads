---
id: decision-1777945114559-blog-pub
category: decision
confidence: 1
tags: ["blog", "publishing", "skill", "pipeline", "wordpress", "seo"]
lifecycle: active
created: 2026-05-05T01:38:34.559Z
last_accessed: 2026-05-05T01:38:34.559Z
access_count: 0
---
BLOG PUBLISH PIPELINE SKILL (May 1, Jairo directive):
Created master skill at `.claude/skills/blog-publish-pipeline/SKILL.md` after repeated publishing failures (raw markdown, missing AEO pairs, no Yoast, no images, no internal links).

The skill replaces the old `wp-blog-publish` skill (now deprecated, points to new one). It contains:
- 7-step workflow: Generate pair → Lint → Convert md→HTML → Publish narrative → Publish AEO → Cross-link handshakes → Add featured image
- Pre-flight checks (search memory, read verified links, read brand voice)
- Quality gate checklist (16 items, all must pass)
- Tool reference table (all scripts, paths, credentials)
- Prevention log (7 past failures with root causes)
- Mandatory Yoast meta on every post, categories set explicitly, em-dash detection

Publish script (`scripts/publish-wordpress-draft.js`) updated to:
- Convert markdown to HTML via marked (FAILS if marked not available)
- Auto-generate Yoast meta description if not provided
- Support --seo-title, --categories flags
- Warn on raw markdown in output, em dashes in title, meta desc length issues

(source: Jairo directive May 1 2026, "wire this knowledge as a master skill or repeatable workflow")
