# Task Registry: Enchantents Prospecting Pipeline
> **Last updated**: 2026-05-06
> **Region**: Yucatan + Quintana Roo, Mexico

## Active Tasks

| ID | Task | Status | Owner | Priority | Depends On | Notes |
|----|------|--------|-------|----------|------------|-------|
| PRP-001 | Build multi-source scraper (Maps, Airbnb, Booking.com, GlampingHub, Glamping.com) | done | -- | P1 | — | firecrawl-cli installed, script ready |
| PRP-002 | Run scraper, compile raw prospect list for Yucatan/QR | done | -- | P1 | PRP-001 | 28 qualified, 27 enriched, 18 ready for outreach |
| PRP-003 | Enrich leads: emails, language detection, intent signals, amenity gaps | done | -- | P1 | PRP-002 | 19/27 with email, 18 outreach-ready |
| PRP-004 | Write 3 cold email templates (auto ES/EN based on lead language) | done | -- | P1 | — | 6 templates written (3 angles × 2 langs) |
| PRP-005 | Build 3-email follow-up sequence via SMTP (skye@enchantents.com) | done | -- | P2 | PRP-004 | 3-touch cadence + tracking CSV |
| PRP-006 | Push enriched leads into Bigin CRM as pipeline entries | done | -- | P1 | PRP-003 | script built + dry-run OK, 18 leads ready |
| PRP-007 | Test pipeline: scrape → enrich → email 10 prospects → track in Bigin | pending | -- | P1 | PRP-003, PRP-004, PRP-006 | waiting for Jai's review of templates |

## Completed

(none yet)

## Blocked

(none yet)
