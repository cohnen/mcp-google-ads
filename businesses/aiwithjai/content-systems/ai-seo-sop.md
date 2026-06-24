# AI SEO SOP — Content Optimization Playbook

> Last updated: 2026-06-02
> Source: ai-seo skill + platform-ranking-factors.md + content-patterns.md
> Applied to: AIJ-404 (comparison guide), AIJ-405 (law firms guide)

## Required Schema Per Article (3 blocks)

1. **Article** — headline, description, author (Person with sameAs), datePublished, dateModified
2. **Organization** — name, url, sameAs links
3. **FAQPage** — only on pages with real Q&A content (one mainEntity per question-answer pair)

## Content Patterns That Win AI Citation

| Pattern | Example | AI Engine Impact |
|---------|---------|-----------------|
| Evidence sandwich | Claim → 3 data points with sources → conclusion | Claude, Perplexity reward factual density |
| Self-contained answer | First sentence directly answers the H2 question | ChatGPT (55% content-answer fit weight) |
| Specific numbers with sources | "88% of AI pilots fail to reach production (Gartner)" | All engines — 15-30% higher citation rate |
| Comparison tables | Feature × Option matrix | Google AI Overviews, Perplexity |
| Pros/cons per option | ### Pros / ### Cons under each listing | ChatGPT, Gemini |

## AEO Agent-Consumption Files

Parallel file alongside each narrative article: `<slug>-aeo.md`

- Frontmatter: `handshake_narrative_url` pointing to narrative version
- Handshake banner: HTML div linking to narrative
- Format: Q&A (H2 = question, answer in bold first sentence)
- Pure markdown (no HTML tables) for clean LLM parsing
- FAQPage JSON-LD schema at bottom

## Per-Platform Notes

| Engine | Key Signal | Action |
|--------|-----------|--------|
| Google AI Overviews | Schema markup | 30-40% visibility boost with FAQPage + Article |
| ChatGPT | Content-answer fit (~55% weight) | Structure answers like ChatGPT writes them |
| Perplexity | FAQPage schema | Highest single signal; self-contained paragraphs |
| Claude | Factual density | Specific numbers with named sources |

## Publishing Order

1. Narrative article published first (gets the URL)
2. AEO article published second with handshake link to narrative URL

## Pre-Publish Checklist

- [ ] Article + Organization + FAQPage JSON-LD schemas
- [ ] Author frontmatter + bio section
- [ ] datePublished / last_updated in frontmatter
- [ ] Self-contained answer paragraphs (first sentence answers the question)
- [ ] Specific numbers with named sources
- [ ] Evidence sandwich pattern (claim → data → conclusion)
- [ ] Comparison tables with clear headers
- [ ] Pros/cons per option
- [ ] Parallel AEO agent-consumption .md file
- [ ] Robots.txt allows GPTBot, PerplexityBot, ClaudeBot, Google-Extended, BingBot
