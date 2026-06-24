# Evergreen Document: Harper — Multi-Business Writer

> **Last updated:** 2026-05-11
> **Status:** Active
> **Type:** Shared service agent (serves all businesses)

---

## What Is Harper?

Harper is a multi-business writer and content strategist. Unlike business-specific agents, Harper serves ALL businesses under `/Users/clawdbot/clawd/businesses/` by dynamically loading context per task.

## Current State

### What's Working
- Kaizen pipeline (4 crons) producing weekly AI ecosystem research reports
- 5 kaizen reports generated (Apr 10 - May 8, 2026)
- Reports saved to `/Users/clawdbot/clawd/memory/kaizen-research-*.md`

### Active Cron Tasks

| Cron ID | Schedule | Task | Business Context |
|---------|----------|------|------------------|
| #142 | Tue 15:00 UTC | Kaizen Research (Tue) | aiwithjai |
| #143 | Fri 15:00 UTC | Kaizen Research (Fri) | aiwithjai |
| #144 | Fri 17:00 UTC | Kaizen Publish Pipeline | aiwithjai |
| #145 | Sun 11:00 UTC | Kaizen Sunday Review | aiwithjai |

### Pipeline Stages
1. **Research** (Tue/Fri) — scrape AI ecosystem, synthesize top findings
2. **Publish** (Fri) — convert research into publishable content
3. **Review** (Sun) — evaluate pipeline quality

### What's Not Working
- SMM suggestion scraper disabled (killed May 8 — the posting queue system itself is active, see smm-automation/evergreen.md)
- Kaizen reports not consistently converting to published X/blog content
- No Nomadixgear or Enchantents content pipeline yet
- maps-landing-service has no voice profile yet

## Connected Systems

| System | Purpose | Status |
|--------|---------|--------|
| WordPress (ai.withjai.com) | Blog publishing | Working |
| X/Twitter (@AIwithJai) | Social distribution | In-house queue — see smm-automation/evergreen.md |
| Kimaki channel #harper | Discord workspace | 1480692949825355846 |
| Skills (102) | Writing, SEO, research | Symlinked from ~/.claude/skills/ |
| Shared memory | Kaizen reports | /Users/clawdbot/clawd/memory/ |

## Legacy

- **Old workspace:** `/Users/Shared/clawd/newsletter/` (3.6GB, Cursor-era, archived)
- **Old channel:** Same Discord channel retained (#harper-newsletter-orchestrator)
- **Migration date:** 2026-05-11

## Next Steps

- [ ] Re-enable SMM suggestion scraper cron for aiwithjai (posting queue system is active; this is the ideation layer)
- [ ] Build Nomadixgear content pipeline (needs voice profile)
- [ ] Build Enchantents content pipeline (needs voice profile)
- [ ] Create maps-landing-service voice profile
- [ ] Track kaizen-to-published conversion rate
