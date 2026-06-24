# Enchantents Prospecting Pipeline
> **Region**: Yucatan + Quintana Roo, Mexico
> **Created**: 2026-05-06

## Goal
Find glamping-adjacent businesses (campgrounds, eco-hotels, cabañas, boutique resorts) in Yucatan and Quintana Roo via online directories, enrich with contact info and intent signals, then send tailored cold emails via jairo@nomadixgear.com SMTP. Track everything in Bigin CRM.

## Sources
1. **Google Maps** — business name, location, rating, reviews, website, phone
2. **Airbnb** — listing type, superhost status, review count, response rate
3. **Booking.com** — pricing, review score, amenities, seasonal availability
4. **GlampingHub.com** — curated glamping directory
5. **Glamping.com** — curated glamping directory

## Search Queries (Yucatan/QR)
- Google Maps: "glamping Yucatan", "glamping Quintana Roo", "campamento glamour Yucatan", "cabanas boutique Quintana Roo", "eco hotel Yucatan", "glamping Tulum", "glamping Merida", "glamping Cancun", "glamping Playa del Carmen", "glamping Valladolid"
- Airbnb: Yucatan + Quintana Roo glamping category
- Booking.com: Yucatan + Quintana Roo, filter by "glamping" / "luxury tent" / "eco lodge"
- GlampingHub: Mexico → Yucatan Peninsula
- Glamping.com: Mexico → Yucatan Peninsula

## Data Schema (per lead)
- business_name
- location (city, state)
- lat/lng (if available)
- website_url
- phone
- email (enriched from website)
- source (maps, airbnb, booking, glampinghub, glampingcom)
- listing_url
- rating
- review_count
- business_type (campground, eco-hotel, cabañas, boutique resort, RV park)
- language (ES/EN — auto-detected from website)
- intent_signals (expanding, seasonal, new listing, no glamping tents yet)
- amenity_gaps (missing: glamping tent, luxury camping, etc.)
- contacted (yes/no)
- bigin_lead_id (CRM tracking)

## Email Sending
- **From**: jairo@nomadixgear.com (SMTP via SKYE_SMTP_* env vars)
- **Reply inbox**: Monitor via `npx zele mail watch --account jairo@nomadixgear.com`
- **Templates**: 3 pain-point angles, ES + EN variants auto-selected by lead language
- **Sequence**: 3-touch cadence (initial → follow-up 3 days → final 7 days)

## CRM Integration
- All leads pushed to Bigin as pipeline entries
- Pipeline stages: New → Contacted → Responded → Qualified → Proposal
- Source tag per lead origin
- Email open/click/reply tracking

## Pain Point Angles
1. **Tourist shift** — "Tulum/Cancun tourists want unique stays. Your cabañas are losing bookings to glamping tents."
2. **Occupancy pressure** — "Hotel occupancy in QR is shifting — operators adding glamping are bucking the trend"
3. **Instagram gap** — "Your eco-resort has no Instagram-worthy accommodations. Here's the cheapest way to add them"

## Skill Chain
1. `firecrawl` — scrape all 5 sources
2. `playwriter` — fallback for JS-heavy pages (Airbnb, Maps)
3. `positioning-angles` — refine pain point hooks
4. `direct-response-copy` (cold email mode) — write templates
5. `email-sequences` — build follow-up cadence
6. `brand-voice` — Enchantents voice calibration
7. SMTP send via jairo@nomadixgear.com
8. `zele` — monitor replies
9. Bigin CRM — lead tracking

## Folder Structure
```
prospecting/
├── pipeline.md (this file)
├── tasks.md
├── sources/
│   ├── google-maps/yucatan-qr-raw.csv
│   ├── airbnb/yucatan-qr-raw.csv
│   ├── booking-com/yucatan-qr-raw.csv
│   ├── glampinghub/yucatan-qr-raw.csv
│   ├── glampingcom/yucatan-qr-raw.csv
│   └── exports/enriched-leads.csv
├── outreach/
│   ├── templates/ (3 templates, ES + EN variants)
│   ├── sequences/ (3-touch cadence)
│   └── sent/tracking.csv
└── scripts/
    ├── scrape-all-sources.mjs
    ├── enrich-leads.mjs
    └── send-sequence.mjs
```
