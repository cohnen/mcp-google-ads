---
archived_at: 2026-05-19T00:04:53.678Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-15-x-hook-research.md::0
original_path: /Users/clawdbot/clawd/memory/2026-02-15-x-hook-research.md
lifecycle: archived
---
# X/Twitter Hook Writing Research Report
**Date**: 2026-02-15
**Scope**: Existing OpenClaw skills, 2026 X best practices, ICP-aware frameworks

---

## PART 1: EXISTING OPENCLAW/X SKILLS (8 Found)

### 1. hook-generator-openclaw (PRODUCTION-READY ⭐)
**Location**: `/Users/clawdbot/clawd/skills/hook-generator-openclaw/`
**Status**: v3.0, production-ready, upgraded 2026-01-23

**Capabilities**:
- **3-Step Pipeline**: Claude Haiku → Sonnet Selection → Ralph Enhancement
- **Quality**: 90-95/100 (vs 85-88 in v2.0)
- **Cost**: $0.50-0.70 per batch (50 hooks → 3 final)
- **Platforms**: Twitter/X, LinkedIn, Instagram, YouTube, TikTok, Medium
- **Token Efficiency**: 95%+ savings via Gemini CLI

**Architecture**:
```
Input → Step 1: Haiku generates 50 hooks (85-90/100) →
Step 2: Sonnet selects top 3 (10-dimension scoring) →
Step 3: Ralph enhances to 90-95/100 →
Output: 3 hooks with scores + patterns

**Platform Databases**:
- `twitter-hooks.json` (7,418 bytes) - 10+ validated hooks (7K+ likes)
- `linkedin-hooks.json` (14,923 bytes) - 20+ hooks (81/100 validated)
- `instagram-hooks.json` (9,097 bytes) - 10+ Reels hooks
- `youtube-hooks.json` (2,132 bytes), `tiktok-hooks.json` (1,283 bytes), `medium-hooks.json` (1,096 bytes)

**Anti-Patterns Documented**:
- "Most people think..." (AI cliché)
- "Imagine" / "Picture this" (generic openings)
- Third-person reporter style (vs first-person witness)
- Information overload

### 2. x-research
**Location**: `/Users/clawdbot/clawd/skills/x-research/`
