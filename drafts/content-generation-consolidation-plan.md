# Content Generation Consolidation Plan
**Date:** 2026-05-04
**Status:** Draft — awaiting Jairo's review

## Current State: 6 Fragmented Workflows

| # | Name | Script | Trigger | Output | Status |
|---|------|--------|---------|--------|--------|
| 1 | Content Radar | `content-radar.py` + `content-radar-drafts.py` | Manual | JSON signals + tweet drafts | Ran 3x May 3, no cron |
| 2 | AIwithJai Content Generator | `aiwithjai-content-generator.sh` + `post-aiwithjai.sh` | Was 3x/day cron | Tweet ideas → post via bird | DEAD — bird tokens expired |
| 3 | Kaizen Pipeline | `kaizen-pipeline/kaizen-pipeline.sh` | Fri cron #88 | Blog articles → WP drafts → email | Blog works, email broken (GOG_KEYRING_PASSWORD) |
| 4 | Content Gatekeeper | `content-gatekeeper.js` | Daily cron #119 | Quality scores 0-100 | Works, doesn't publish |
| 5 | Content Pipeline Review | `content-pipeline-review.js` | Weekly cron #94 | Staleness report | Works, doesn't act |
| 6 | WordPress Publishing | `publish-wordpress-draft.js` | Called by #3 | Posts to WP REST API | Works, but WP password may be stale |

## Problems

1. **No unified flow** — Radar generates signals nobody reads. Gatekeeper scores articles nobody publishes. Pipeline review flags staleness nobody fixes.
2. **Dead X pipeline** — bird tokens expired Apr 28. No tweets posted in 6+ days.
3. **Broken email digest** — GOG_KEYRING_PASSWORD not in cron env. Kaizen research produces articles but you never get the email.
4. **6 scripts doing what 2 could** — Radar and Content Generator overlap heavily. Gatekeeper and Pipeline Review overlap.
5. **No publish trigger** — Articles sit as WP drafts forever. Nobody clicks "publish."

## Proposed: 2 Workflows

### Workflow A: LONG-FORM (Kaizen → Blog → Email)

**Purpose:** Weekly research → publishable blog articles → email digest to subscribers
**Frequency:** Fridays (research) + automatic publishing

```
FRIDAY 3pm UTC
  │
  ▼
Kaizen Research (cron #88)
  │  • Investigate AI agent landscape
  │  • Produce research report
  │
  ▼
Blog Article Generation
  │  • Top 3-5 findings → AEO + narrative format
  │  • Two versions per finding (structured + human-readable)
  │  • Voice: follow blog-generation-prompt.md + past "fuck yeah" examples
  │
  ▼
Content Gatekeeper (auto-score)
  │  • Score each article 0-100
  │  • Articles ≥90: auto-publish to WP
  │  • Articles 70-89: hold for Jairo review
  │  • Articles <70: reject, regenerate
  │
  ▼
Publish to WordPress
  │  • publish-wordpress-draft.js
  │  • Status: publish (not draft) for ≥90 scores
  │
  ▼
Email Digest + Social Posts
  │  • build-email.js → HTML digest
  │  • gog send from clawvershipps@gmail.com → changizin@gmail.com
  │  • Include links to published articles
  │  • FIX NEEDED: GOG_KEYRING_PASSWORD in cron env
  │
  ▼
Social Promotion (DRIVES TRAFFIC)
  │  • Generate 2-3 tweets per published article
  │  • Hook + link to article on ai.withjai.com
  │  • CTA in reply tweet ("Sign up to our newsletter...")
  │  • Queue in Discord for Jairo's approval
  │  • Post via bird CLI from @clawvershipps
  │  • FIX NEEDED: X cookies/tokens refresh
  ▼
Cross-post to LinkedIn (optional)
     • LinkedIn post version per article
     • 2,800 char limit
     • Queue in Discord for approval
     • Post via linkedgraphix or manual```
```

**Scripts:** kaizen-pipeline.sh + content-gatekeeper.js + publish-wordpress-draft.js + build-email.js + post-aiwithjai.sh
**Crons:** #88 (Friday research), #119 (daily gatekeeper — repurpose as auto-publish trigger)

**Revenue loop:** Kaizen research → blog articles → social promotion → traffic to ai.withjai.com → newsletter signups → product CTAs ($29 Starter Kit, $19 Prompts Bundle)

### Workflow B: SHORT-FORM (Radar → X/Twitter)

**Purpose:** Daily content signals → tweet drafts → scheduled posting
**Frequency:** Daily scan, 1-3 posts/day

```
DAILY 7am UTC
  │
  ▼
Content Radar Scan
  │  • Scrape X, HN, Reddit, LinkedIn
  │  • Score by engagement thresholds
  │  • Top 5-10 signals
  │
  ▼
Tweet Draft Generation
  │  • Generate 3-5 draft tweets from signals
  │  • Variety: hot takes, questions, one-liners, thread hooks
  │  • NOT formulaic statement+CTA+hashtag
  │  • 280 char hard limit
  │  • CTA in reply tweet only, never main tweet
  │
  ▼
Post to Discord for Review
  │  • Drop drafts in Discord thread (Jairo is on Android)
  │  • One tweet per message, copy-paste ready
  │  • Jairo approves or edits
  │
  ▼
Post via bird CLI
     • bird post from @clawvershipps
     • FIX NEEDED: refresh X cookies/tokens
```

**Scripts:** content-radar.py + content-radar-drafts.py + post-aiwithjai.sh (or bird directly)
**Crons:** New daily cron for radar scan. Posting stays manual (Jairo approves)

### What Gets Wired Together (nothing deleted)

| Existing Script | Role in New Flow |
|-----------------|------------------|
| `aiwithjai-content-generator.sh` | **KEEP** — still generates tweet ideas from intel-feed + banger-vault |
| `content-radar.py` | **KEEP** — feeds signals into Workflow B |
| `content-radar-drafts.py` | **KEEP** — generates tweet drafts from radar signals |
| `content-pipeline-review.js` | **KEEP** — weekly staleness audit on cron #94 |
| `content-gatekeeper.js` | **ADD auto-publish trigger** — scores ≥90 → call publish-wordpress-draft.js |
| `publish-wordpress-draft.js` | **KEEP** — now called by gatekeeper for auto-publish |
| `kaizen-pipeline.sh` | **KEEP** — main long-form pipeline |
| `kaizen-newsletter.sh` | **FIX** — add GOG_KEYRING_PASSWORD env var |
| `build-email.js` | **KEEP** — HTML email builder |
| `post-aiwithjai.sh` | **KEEP** — posts via bird CLI when tokens refresh |
| `banger-vault.json` / `intel-feed.json` | **KEEP** — used by content generator |
| `shared-brain/aiwithjai-approval-state.json` | **KEEP** — approval state for content generator |

No scripts deleted. No files removed. Only new wiring between existing scripts.

## Broken Things to Fix

| Fix | Effort | Impact |
|-----|--------|--------|
| GOG_KEYRING_PASSWORD in cron env | 5 min | Unblocks email digest |
| X cookies refresh (bird CLI) | 10 min (Jairo logs into x.com in Safari) | Unblocks X posting |
| WP app password (may be stale) | 5 min (regenerate in WP admin) | Confirms blog publishing still works |
| Content Gatekeeper auto-publish | 30 min (add ≥90 threshold → publish action) | Eliminates manual publish step |

## Implementation Order

1. **Fix email digest** — Set GOG_KEYRING_PASSWORD in cron env, test `gog send`
2. **Fix X tokens** — Jairo logs into x.com in Safari, bird reads cookies
3. **Verify WP publishing** — Test publish-wordpress-draft.js with current creds
4. **Wire auto-publish into gatekeeper** — Score ≥90 → auto-publish instead of draft
5. **Set up daily radar cron** — Content Radar runs daily, drops drafts in Discord
6. **Kill dead scripts** — ~~Remove aiwithjai-content-generator.sh, merge intel-feed into radar~~ **NO DELETES.** Wire existing scripts together instead.
7. **Test end-to-end** — Run Kaizen Friday, verify: research → articles → publish → email

## Key Decisions Needed From Jairo

1. ~~**Auto-publish threshold:**~~ **DECIDED:** Articles scoring ≥90 auto-publish
2. ~~**Email frequency:**~~ **DECIDED:** Daily summary digest
3. ~~**X posting:**~~ **DECIDED:** Queue in Discord for approval
4. **Social per article:** How many social posts per published article? (default: 2-3 tweets + 1 LinkedIn)
