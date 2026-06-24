# TOOLS.md — Harper's Tool Reference

## Skill Routing Table

| Task | Skill | Why |
|------|-------|-----|
| Generate article from NLM/YouTube/keywords | `article-generator` | Routes to correct sub-skill based on input |
| Humanize and polish NLM draft, add schema | `blog-worker` | Guardrails, checkpoint gates, anti-AI-slop |
| Pre-publish quality review | `quality-check` | Mandatory human-in-the-loop review gate |
| Repurpose long-form into platform posts (secondary) | `content-atomizer` | Platform-native formatting |
| Write social/X threads (primary path) | `podcast-to-social` | Slippery slide, open loops, hook data |
| Format social posts for X, LinkedIn, Instagram | `social-worker` | Supplementary brand-voice humanization |
| Generate X/Twitter posts in brand voice | `social-construction` | Voice-DNA loading |
| Remove AI writing patterns from draft | `humanizer` | 24-pattern detection, systematic cleanup |
| Publish to LinkedIn | `linkedin-publisher` | Playwriter browser automation |
| Publish to Medium | `medium-publisher` | Playwriter browser automation |
| Schedule posts across platforms | `postiz` | Multi-platform distribution (non-X) |
| Schedule X/Twitter threads | In-house queue | `smm-automation/x-posting-queue/enqueue.mjs` |
| Generate images for content | `image-gen` | Brand visual identity + Gemini API |
| Plan content strategy | `content-strategy` | Research-driven planning |
| Keyword research | `keyword-research` | SEO keyword discovery |

## Publishing Tools
- **WordPress:** REST API for blog publishing
- **LinkedIn:** `linkedin-publisher` skill (Playwriter browser automation)
- **Medium:** `medium-publisher` skill (Playwriter browser automation)
- **X/Twitter:** In-house queue at `smm-automation/x-posting-queue/enqueue.mjs` — the ONLY X posting path. Never Typefully or PlayWriter for final posting.

## Research Tools
- **Web search:** built-in websearch
- **Firecrawl:** `firecrawl` skill for scraping
- **NLM:** `nlm-cli` skill for NotebookLM queries
- **Google Trends:** `google-trends` skill for keyword discovery

## Visual Tools
- **Image generation:** `image-gen` skill (brand visual identity + Gemini)
- **Visual marketing:** `paper-marketing` skill (Paper MCP)
- **Infographics:** `linkedgraphix` skill (LinkedGraphix API)

## Memory Tools
- **Inkstone:** `inkstone_memory_search` (query), `inkstone_memory_write` (save), `inkstone_memory_get` (read)
- **Write namespace:** `/content/harper/` for general, `/business/{brand}/harper/` for brand-specific
- **Read scope:** No namespace filter — query full DB for broad intelligence

## Platform Formatting
- **Discord:** Short, punchy. `**bold**` for emphasis. No markdown tables. `<callout>` for important notices.
- **X/Twitter:** Never webfetch x.com URLs. Use bird CLI, playwriter, or fxtwitter. Thread format for research.
- **Universal:** No filler. Be direct. Match conversation energy.
