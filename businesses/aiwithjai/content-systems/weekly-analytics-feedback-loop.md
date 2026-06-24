# AIwithJai Weekly Analytics Feedback Loop

Created: 2026-05-17
Source: Leveraging AI #292 takeaway: skills need feedback loops, not just generation. This turns content performance into updated hooks, topics, and next-week decisions.

## Goal

Stop treating X posts as isolated drafts. Every published post should teach us something about:

1. which pain angle gets attention,
2. which hook pattern earns engagement,
3. which content body holds replies,
4. which CTA creates clicks or buyers,
5. what to write next.

The metric that matters is not vanity engagement alone. It is **attention that moves toward the AI Employee offer**.

## Weekly rhythm

Every Monday:

1. Pull the last 7 to 14 days of @AIwithJai posts.
2. Tag each post by:
   - pain angle,
   - hook pattern,
   - audience,
   - offer fit,
   - CTA type.
3. Compare performance:
   - likes,
   - replies,
   - reposts,
   - reply quality,
   - link clicks when available,
   - Stripe/Calendly events when available.
4. Extract lessons:
   - double down,
   - revise,
   - kill,
   - needs more proof,
   - better as lead magnet/article/reply.
5. Feed winners back into:
   - `aiwithjai-hook-intelligence`,
   - hook performance JSON,
   - next week's X drafts,
   - reply-man angle selection,
   - landing page headline tests.

## Content taxonomy

### Pain angles

Use these tags consistently:

| Tag | Meaning | Example hook direction |
|---|---|---|
| `tool_overload` | Too many AI tools, no working system | AI tools as expensive bookmarks |
| `manual_loops` | Copy-paste and repetitive admin | $26K/year data-entry employee |
| `founder_router` | Founder stuck routing every decision | Tiny decisions landing on desk |
| `unfinished_workflow` | Automation stops at the last 30 percent | The tool is not the problem |
| `proof_test` | Try one real workflow fast | Skip the demo, go live by Friday |
| `context_bloat` | Bloated prompts/configs make agents worse | Shorter config, better AI employee |
| `template_confusion` | Too many templates, not enough tested defaults | Which 3 actually work |
| `expensive_mistake` | Runaway workflows, wrong setup, bad mapping | Dry-run before business data |
| `vertical_law` | Law firm admin/billable leakage | Admin work eating billable hours |
| `vertical_real_estate` | Lead speed and showing coordination | Leads go cold in minutes |

### Hook patterns

Use these tags:

| Tag | Meaning |
|---|---|
| `direct_value` | Resource, checklist, prompt, teardown |
| `pain_pill` | Quantifies active bleeding |
| `contrarian` | Challenges default belief |
| `first_person` | Lived observation or experiment |
| `warning` | Risk, loss, expensive mistake |
| `identity` | Founder/operator/self-image tension |
| `experiment` | Fast test or proof protocol |
| `curiosity` | Non-obvious insight with payoff |

### CTA types

| Tag | Meaning |
|---|---|
| `none` | Pure value, no commercial ask |
| `reply_link` | CTA in reply with link |
| `lead_magnet` | Points to checklist or free artifact |
| `offer` | Points directly to AI Employee setup |
| `conversation` | Asks for reply/DM/comment |

## Decision rules

### Double down

If a post beats the median engagement rate by 2x or gets high-quality replies:

- write 2 variants from the same pain angle,
- preserve the hook pattern,
- change the proof/body angle,
- consider using it as a landing page headline or lead magnet subject.

### Revise

If hook engagement is weak but the idea is strategic:

- rerun the topic through `aiwithjai-hook-intelligence`,
- use stronger pain language from Reddit/Knox,
- add proof or a sharper example.

### Kill

If a post has weak engagement and weak strategic fit:

- do not rescue it,
- mark the angle as low priority,
- only revisit if new proof appears.

### Split

If a post gets replies on one sub-point but not the main point:

- split the sub-point into its own post,
- tag the original as “body outperformed hook”.

### Convert

If a post gets saves/bookmarks or asks for details:

- turn it into a lead magnet section, blog post, or checklist.

## Weekly report format

```md
# AIwithJai Weekly Content Analytics - YYYY-MM-DD

## Summary
- Posts analyzed:
- Median likes:
- Median replies:
- Best pain angle:
- Best hook pattern:
- Best CTA type:
- Revenue signal:

## Top posts
| Rank | URL | Hook | Pain | Pattern | Likes | Replies | Reposts | Lesson |
|---|---|---|---|---|---:|---:|---:|---|

## Losers worth learning from
| URL | Hook | Why it likely missed | Action |
|---|---|---|---|

## Decisions
- Double down:
- Revise:
- Kill:
- Convert:

## Next week queue
1.
2.
3.
```

## Current automation

Script:

`/Users/clawdbot/clawd/scripts/aiwithjai-weekly-analytics.py`

Hermes cron wrapper:

`/Users/clawdbot/.hermes/scripts/aiwithjai-weekly-analytics.sh`

Cron job:

- `a5cadb24c91f` — **AIwithJai weekly content analytics feedback loop**
- Schedule: `0 9 * * 1` — Mondays at 9:00 AM scheduler local time
- Delivery: origin Discord thread

Outputs:

- raw snapshots: `/Users/clawdbot/clawd/businesses/aiwithjai/analytics/snapshots/`
- latest snapshot alias: `/Users/clawdbot/clawd/businesses/aiwithjai/analytics/snapshots/latest-x-metrics.json`
- weekly reports: `/Users/clawdbot/clawd/businesses/aiwithjai/analytics/reports/`
- latest report alias: `/Users/clawdbot/clawd/businesses/aiwithjai/analytics/reports/latest-weekly-report.md`
- generated content queues: `/Users/clawdbot/clawd/businesses/aiwithjai/content/queues/`
- latest queue alias: `/Users/clawdbot/clawd/businesses/aiwithjai/content/queues/latest-content-queue.md`
- machine-readable hook intelligence: `/Users/clawdbot/clawd/businesses/aiwithjai/content-systems/latest-hook-performance-intelligence.json`
- shared hook performance registry: `/Users/Shared/clawd/newsletter/brands/ai.withjai/content/06-analytics/hook-performance.json`

Run manually:

```bash
cd /Users/clawdbot/clawd
export PATH="/opt/homebrew/bin:/Users/clawdbot/.npm-global/bin:/Users/clawdbot/.bun/bin:$PATH"
python3 scripts/aiwithjai-weekly-analytics.py --days 14 --limit 80
```

## Repost system

The `content-repost-manager` skill reads the outputs of this analytics loop and identifies repost candidates. It shares the same data (snapshots, hook performance, content taxonomy) and writes a repost queue at `analytics/repost-queue.md`.

Key rules:
- **Trending content (market_news, dated market_signal) is never reposted.** It stales in hours.
- **Evergreen content (pain angles, contrarian, frameworks)** becomes repost eligible after platform-specific cooldowns (X: 30d, LinkedIn: 60d).
- **Cross-platform adaptation** — X bangers get adapted (not copied) for LinkedIn/Instagram using the same winning pain angle + hook pattern.
- The skill is brand-agnostic and discovers analytics paths from evergreen.md. Any brand in `businesses/` can use it.

## Missing data to wire later

Bird currently exposes likes, replies, and reposts for profile pulls. It does not expose impressions or link clicks in the current profile command output.

To complete the revenue loop, add one of these:

1. UTM links on reply CTAs and WordPress analytics lookup.
2. Stripe payment-link event check.
3. Calendly booking-source check.
4. Manual click column in the weekly report until analytics is wired.

## Important constraint

Do not let the analytics loop optimize toward “AI Twitter engagement” if it stops driving the AI Employee offer. A lower-engagement post that gets one buyer conversation beats a viral generic AI tool list.
