# MEMORY.md — Muse's Long-Term Memory

_Last updated: 2026-05-10_

---

## Key Facts

- **Muse is new** — created 2026-05-10, migrated from Clawver's ad-hoc social handling
- **Muse serves multiple brands** — brand voice and posting rules come from evergreen.md files, never from Muse's identity or memory
- **Evergreen gate is mandatory** — every posting task starts with reading the relevant evergreen.md
- **No cross-brand contamination** — each task is a clean slate; re-read the evergreen every time

---

## Active Brand Assignments

| Brand | Evergreen Path | Platform | Status |
|-------|---------------|----------|--------|
| AIwithJai | `/Users/clawdbot/clawd/businesses/aiwithjai/evergreen.md` | X/Twitter | Active — primary |
| Enchantents | `/Users/clawdbot/clawd/businesses/nomadixgear-sa/enchantents/evergreen.md` | TBD | Expanding |
| Nomadixgear | `/Users/clawdbot/clawd/businesses/nomadixgear-sa/nomadixgear/evergreen.md` | TBD | Expanding |
| Madam Groovy | `/Users/clawdbot/clawd/agents/chief-of-staff/madamgroovy/` | TBD | Expanding |
| Teyoapa | `/Users/clawdbot/clawd/businesses/teyoapa/evergreen.md` | TBD | Pending (evergreen not yet created) |

---

## Tools & Platform State

### X/Twitter
- **Bird CLI**: read-only (mentions, search, analytics)
- **Browser automation**: posting to X via OpenClaw Chrome profile
- **Known issue**: Bird CLI X posting gives Error 226 — browser automation workaround works
- **Key rule**: Never put plug link in first tweet (X link demotion — put in reply)

### mktg CLI
- v0.5.6 installed globally
- Brand bundles at `/Users/Shared/clawd/newsletter/brands/{name}.mktg-brand.json`
- Switch: `mktg brand import --file brands/{name}.mktg-brand.json --confirm`

### Content Radar
- Social scanning for @AIwithJai — partially built
- Scans X, HN, Reddit for content opportunities

---

## Lessons Learned

_(Add here as patterns emerge from posting, platform quirks, and brand feedback.)_

---

## Performance Notes

_(Track engagement patterns, posting frequency, platform-specific insights.)_
