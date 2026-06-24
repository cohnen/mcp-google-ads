---
id: correction-1777655408661-blog-art
category: correction
confidence: 1
tags: ["blog", "ai-withjai", "aeo", "publishing", "correction", "kaizen"]
lifecycle: active
created: 2026-05-01T17:10:08.661Z
last_accessed: 2026-05-01T17:10:08.661Z
access_count: 0
---
BLOG ARTICLE FORMAT ENFORCEMENT (May 1 correction):

Every ai.withjai blog article MUST be published as TWO WordPress posts:
1. AEO Structured version (question-based headings, human-handshake orange div, SEO comment block, hidden markdown mirror pre tag, NO images/author box)
2. Narrative Human version (traditional blog, llm-handshake blue div, Article+FAQPage schema, author block, featured image, category set explicitly)

NEVER publish a single markdown file as a blog post. ALWAYS create both versions. The blog-generation-prompt.md now contains the full format spec.

ROOT CAUSE: The old blog-generation-prompt.md had no mention of AEO pairs, schema, or handshake divs. Fixed May 1 by adding the full publishing format to the prompt file.

The memory system DID have the rules (principle-blog-pub.md, correction-1777427867915, rule-the-defi, fact-1777423662916) but the agent didn't search memory before starting the task. The fix is twofold: (a) the prompt file now encodes the rules so they're always in context, (b) the pipeline script reminds agents to search memory first.

(source: Jairo correction May 1 2026)
