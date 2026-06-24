---
archived_at: 2026-05-18T01:07:50.590Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-15-x-hook-research.md::2
original_path: /Users/clawdbot/clawd/memory/2026-02-15-x-hook-research.md
lifecycle: archived
---
**Note**: Could integrate with hook-generator for "video → hooks" workflow

### 5. nomadix-outreach-automation
**Location**: `/Users/clawdbot/clawd/skills/nomadix-outreach-automation/`
**Purpose**: Template-based outreach with classification

**Relevance**: Has template selection logic (A/B/C) that could inform ICP-aware hook selection:
- Template A: Real conversation details
- Template B: Product-focused
- Template C: Warm nurture

### 6. perplexity-research
**Location**: `/Users/clawdbot/clawd/skills/perplexity-research/`
**Purpose**: Deep research via Perplexity API
**Models**: perplexity/sonar-pro-search, perplexity/sonar-deep-research

### 7. public/skydropx
**Location**: `/Users/clawdbot/clawd/skills/public/`
**Purpose**: Shipping/logistics (not relevant to hooks)

### 8. qmd-skill
**Location**: `/Users/clawdbot/clawd/skills/qmd-skill/`
**Purpose**: Unknown (metadata only)

## PART 2: 2026 X/TWITTER HOOK BEST PRACTICES

### 2026 Algorithm Changes (Graham Mann Research)
**Critical Update**: January 2026 - Grok now handles ranking

**Key Factors**:
1. **Engagement velocity in first 30 minutes** (biggest factor)
 - If tweet gets likes/replies/RTs in first 30 min → pushed to more people
 - If quiet → dies

2. **Sentiment analysis** (new)
 - Positive, constructive content = wider distribution
 - Negative, combative = throttled even with engagement
 - Rage-bait is dying

3. **Replies weighted heavily**
