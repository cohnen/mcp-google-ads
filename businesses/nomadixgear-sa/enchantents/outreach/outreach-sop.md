# Enchantents Outreach SOP
> Canonical process from lead intake to close
> **Sole source of truth** — replaces outreach-rules.md, 3-touch-sequence.md, SKYE-HANDOFF.md
> **Last updated**: 2026-06-07
> **Principles**: James Shields 7-principle cold email system

---

## 1. Process Overview

```
Lead Intake → Research → Match Angle → Personalize → Send (Touch 1)
  → Wait 3 days → Follow-up (Touch 2) → Wait 4 days → Follow-up (Touch 3)
  → Wait 3 days → Follow-up (Touch 4) → Wait 4 days → Breakup (Touch 5)
  → Positive Reply? → WARM CALL within 5 minutes (NOT another email)
```

**Before any work**: read `tasks.md` + `thread-tracker.md` for current state.

---

## 2. Lead Intake & Qualification

### Sources
- **Hot prospects**: decision-makers from Tier 1 resort developers (GatherGrounds, Under Canvas, etc.)
- **Bigin CRM**: existing contacts who've interacted before — not cold, audit status first
- **Yucatan/QR leads**: scraped leads for smaller operators — match to Segment B pitch
- **Re-engagement queue**: old leads who went cold — re-engagement sequence only

### Classification
| Type | Pitch | Best Angle |
|------|-------|------------|
| Resort developer (multiple properties) | Scale, reliability, delivery, local advantage | Occupancy pressure or Tourist shift |
| Small operator / first-time | ROI calculator, phased delivery, education | Instagram gap or Tourist shift |
| Existing client cross-sell | Upgrade, expand, new models | Reference their own purchase |

### Do NOT contact
- ENC-012 (Aaron Chan / Loka) — wrong person, stop-contact flagged
- ENC-020 (Sanará Tulum) — website says no longer operating
- Any lead with `stop-contact` flag in thread-tracker.json

### Dead routes (bounced all addresses)
- Huttopia (ENC-006) — all 3 emails bounced, need new contact research
- Leads with all addresses returning 550 CSR blocks — find alternative contact method or mark dead

---

## 3. Match Pain-Point Angle

### Angle 1: Tourist Shift
- **Hook**: Tourists want unique stays, traditional cabañas losing bookings
- **Data**: Riviera Maya properties with glamping getting 70%+ occupancy
- **Best for**: cabañas, boutique hotels, eco-hotels without glamping

### Angle 2: Occupancy Pressure
- **Hook**: Seasonal operators need year-round revenue
- **Data**: Glamping tents operate year-round (4-season rated, marine-grade acrylic)
- **Best for**: seasonal campgrounds, RV parks, eco-hotels

### Angle 3: Instagram Gap
- **Hook**: Properties without Instagram-worthy accommodations losing social traction
- **Data**: Glamping content gets 3x more engagement than traditional hotel content
- **Best for**: boutique hotels, eco-resorts with weak social presence

---

## 4. Personalization & Research

**Before writing any email:**
1. Visit the lead's website — understand their property, aesthetic, pain points
2. Check LinkedIn for the decision maker (title, recent activity, what they post about)
3. Look up property reviews on Google/TripAdvisor — what do guests complain about? (noise, heat, limited rooms, lack of unique experiences)
4. **Verify social proof in Zoho Books** — never invent client names, model counts, or locations

**Zoho Books verification:**
```bash
npx mcporter@latest call 'zoho-bigin.ZohoBooks_list_invoices' \
  --config /Users/clawdbot/clawd/config/mcporter.json \
  'query_params={"organization_id":"2738724","per_page":"200","customer_name":"[name]"}'
```

**Verified social proof (use these, don't invent):**
- Habitas Bacalar — repeat client, inner roofs in palm cabins
- LJS Chichikan (Valladolid) — 34 units, $8.75M MXN investment
- Destino Mío (Tulum) — active 2026 project
- The Nest (Costa Rica) — Octagomes, Zoltans, Decagomes
- Holos (Costa Rica) — Makto, Maktun, Octagome

---

## 5. Email Hard Rules (NEVER violate)

### Subject Lines
- **<40 characters** (mobile-first, hoteliers check on phone)
- Pain-point specific, NOT generic like "glamping opportunity"
- Get subject approved BEFORE writing email body
- NO em dashes (—) — instant AI tell
- Mexican Spanish standard (tú, not vos)

### Product Description
- **DO say**: "Carpa de glamping de lujo" / "cabaña de glamping premium"
- **DO say**: "Lona acrílica premium 300gr/m²" + "estructura de acero galvanizado" + "hilo Tenara grado yate" + "5 años de garantía"
- **DO say**: Specific model names (Hexagome, Octagome, Decagome, Pentagome, Tatun, Dakini)
- **DO link the model name** — "Hexagome" alone is an unknown word. Link it to the product page so they can click and see what it is: `enchantents.com/modelo-hexagome`
- **DO include a "ver productos" link** in paragraph 2 — if they won't read model names, they'll click a link
- **DO NOT say**: "Estructura modular de alta gama" (means nothing to a hotelier)
- **DO NOT say**: "Geometric structure" or "sacred geometry" (B2C language)
- **DO NOT describe what it's NOT**: only describe what it IS

### Email Tone
- Sound like a WhatsApp message, NOT a marketing email
- Short paragraphs (2-3 sentences max)
- NO bullet point lists (the biggest AI tell)
- NO bold headers ("Why This Makes Sense:")
- NO corporate buzzwords (leverage, optimize, capture, differentiate, elevate, navigate, utilize)
- NO "I wanted to share..." / "I'd love to share..." / "Would you be open to..."
- NO P.S. sections
- Vary sentence length — short punchy + longer explanatory
- ONE question max per email
- Conversational, like texting a business acquaintance

### Currency & Language
- **Currency**: USD ($) only — no £ or €. If source mentions £, convert (x1.25) and drop £ entirely
- **Language**: Mexican Spanish standard (tú, not vos; no voseo)
- Auto-detect from website: if site is Spanish, send in Spanish
- If bilingual site, default to Spanish for Mexico-based leads

---

## 6. Email Structure (3 paragraphs max)

### Paragraph 1: Pain-Point Opener
Open with a specific data point about THEIR situation. NOT about Enchantents.
- "Un resort en Bacalar instaló 6 carpas y está generando $180K USD/año."
- "Your competitor in Tulum added glamping tents last season."

### Paragraph 2: What We Offer (with materials + link)
Name the specific product and materials — this is where hoteliers decide you're real.
- "Son carpas de glamping de lujo: lona acrílica 300gr/m², acero galvanizado, hilo Tenara grado yate, 5 años de garantía."
- **Always include a product link** — a model name like "Hexagome" is meaningless to them. The link is what makes it real. Embed it in the model name or add a "ver productos" line.
- Example with embedded link (markdown): `[Hexagome](https://enchantents.com/modelo-hexagome)`

### Paragraph 3: Soft CTA
Ask a question, don't push a meeting.
- "¿Te interesa ver números para tu propiedad?"
- "¿Te muestro cómo quedarían en tu terreno?"
- "Curious if you've looked at glamping as an add-on?"

---

## 7. Sending Protocol

### SMTP Configuration
- **From**: jairo@nomadixgear.com
- **Sign as**: "Jairo" + "Enchantents" (first name only, no last name, no title)
- **SMTP**: mail.enchantents.com:465 (SSL) — creds in `/Users/Shared/nomadixgear/.env` (SKYE_SMTP_*)
- **Send script**: `prospecting/scripts/send-sequence.mjs`

### Rate Limits
- **5 MINUTES** between sends (never bulk-fire, triggers spam filters)
- Single-threaded sends only — no parallel dispatch

### Send Process
1. Write email body in the send script or a draft file
2. **Record** in `outreach/sent/tracking.csv` after send
3. **Update** thread-tracker.json with outbound message, increment outbound count
4. **Push to Bigin CRM** — create Contact + Deal (see section 10 for the exact CLI command and verification protocol)
5. If address bounces → update thread-tracker with bounce flag, try alternative address

### Bounce Handling
| Bounce type | Pattern | Action |
|-------------|---------|--------|
| CSR / Account blocked | `550 5.7.1 [CSR] Account blocked` from MailChannels | Mark bounced, use alternative address if available |
| Message blocked | `550 5.7.1 [CS] Message blocked` from MailChannels | Mark bounced, retry via direct SMTP to different address |
| Hop count exceeded | `554 5.4.14 Hop count exceeded` from Outlook | DNS/loop issue — mark dead unless better address found |
| All addresses dead | No route works for any address | Mark `all-routes-dead` in tracker, research new contact or close |

---

## 8. Follow-Up Cadence (5-Touch Sequence)

**CRITICAL — Shields principle 4**: Most replies come on touch 3 or 4. Never stop at touch 1.

All follow-ups are **replies to the same thread** — never start a new thread.

| Touch | Day | Type | Content |
|-------|-----|------|---------|
| 1 | 0 | Cold email | Pain-point → product → CTA |
| 2 | 3 | Value-add | New data point: ROI, payback period, proof |
| 3 | 7 | New angle | Different pain point from touch 1 |
| 4 | 10 | Social proof | Specific client name + result number |
| 5 | 14 | Breakup | Door open, ROI calculator link |

### Touch 2 — Value-Add (Day 3)
**ES:**
Otro dato: ese resort en Bacalar usó las carpas para eventos privados en temporada baja. Fiestas empresariales, bodas pequeñas. El ADR subió un 25%.

¿Te interesa saber cómo funciona el modelo?

**EN:**
Another data point: that Bacalar resort used the tents for private events in low season. Corporate retreats, small weddings. ADR went up 25%.

Curious how the model works?

### Touch 3 — New Angle (Day 7)
Pick a second pain-point angle (different from touch 1).
- If touch 1 was Tourist Shift → use Occupancy Pressure
- If touch 1 was Occupancy Pressure → use Instagram Gap
- If touch 1 was Instagram Gap → use Tourist Shift

### Touch 4 — Heavy Social Proof (Day 10)
Lead with the strongest client reference for their segment.
- Resort developer: LJS Chichikan 34 units, $8.75M MXN
- Mexico boutique: Destino Mío Tulum 2026 expansion
- Costa Rica/LATAM: The Nest, Holos, Finca Tierras cluster

### Touch 5 — Breakup (Day 14)
**ES:**
Lo dejo aquí — quizás no es el momento. Si alguna vez tiene sentido, nuestra calculadora de ROI está en enchantents.com/roi.

**EN:**
I'll leave it here — timing might not be right. If it ever makes sense, our ROI calculator is at enchantents.com/roi.

---

## 9. Warm-Call Protocol (Shields Principle 5)

**When a lead sends a positive reply** — interested, wants info, asks for pricing — you call them. Not email back.

**Rule**: Call within 5 minutes of seeing the reply. The #1 mistake is back-and-forth emailing that kills the deal.

### How to find their phone number
1. Check their email signature (many include a phone)
2. Look up their LinkedIn profile
3. Check the lead's website "Contact" page
4. Check thread-tracker.json for previously captured numbers
5. If no number found: reply asking for a quick call time

### Call script (short, not salesy)
```
Hi [name], this is Jairo from Enchantents. You replied about the tents —
want to hear what makes sense for your property? Got 5 minutes?
```

### After the call
1. Update thread-tracker.json: move to `warm-call-completed`
2. Update Bigin: move Deal to "Qualified" or "Negotiation"
3. Send one follow-up email with spec sheet / pricing referenced on the call

---

## 10. CRM & Tracking (After Every Touch)

### Thread Tracker (canonical state)
File: `outreach/thread-tracker.json`
- Update after every send, bounce, reply, or OOO
- Recording structure: `{company, emails[], status, flags[], counts{outbound, human_reply, auto_reply, bounce}, messages[]}`

### Thread Tracker (human view)
File: `outreach/thread-tracker.md`
- Regenerate from .json after every batch of changes

### Tracking CSV
File: `outreach/sent/tracking.csv`
- Append row per send: date, lead ID, company, email, subject, status

### Bigin CRM

**CRITICAL — Always verify before creating.** Bigin may already have this contact from another user (Jairo, Skye, another pipeline). Creating duplicates causes confusion downstream.

#### Step 1: Check if contact already exists
Before pushing, search Bigin by email to avoid duplicates:

```bash
npx mcporter@latest call zoho-bigin.Bigin_searchRecords \
  'path_variables={"module_api_name":"Contacts"}' \
  'query_params={"email":"[lead-email]"}' \
  --config /Users/clawdbot/clawd/config/mcporter.json
```

- If contact **exists**: note their Contact ID, use it for the Deal. Do NOT create a new Contact.
- If contact **doesn't exist**: proceed to create.

> **Why this matters**: Jairo may have entered a lead manually, or another Bigin user may have created the contact from a different channel. Creating duplicates makes pipeline reporting unreliable.

#### Step 2: Push to Bigin

**Bulk push from enriched leads file:**

```bash
# Dry run first (always)
node prospecting/scripts/push-to-bigin.mjs --dry-run

# Live push (creates Contact + Deal per lead)
node prospecting/scripts/push-to-bigin.mjs

# Push only email-ready leads (with verified emails)
node prospecting/scripts/push-to-bigin.mjs --email-only

# Limit to first N leads (test batch)
node prospecting/scripts/push-to-bigin.mjs --dry-run --limit 5
```

The script reads from `sources/exports/enriched-leads.json` and sync state from `sources/exports/bigin-sync.json`. Already-synced domains are skipped automatically.

#### Step 3: Update on subsequent touches
- Move Deal stage from "Primer contacto" → "Contactado" after touch 1 sent
- Move Deal stage to "Responded" if human reply received
- Add Notes to the Contact for each touch sent (content, date, next action)

#### Step 4: Add notes per touch
```bash
npx mcporter@latest call zoho-bigin.Bigin_addNotesToSpecificRecord \
  'path_variables={"module_api_name":"Contacts","record_id":"[contact-id]"}' \
  'body={"Note_Title":"Touch 1 - 2026-06-07","Note_Content":"Cold email sent. Angle: tourist shift. Subject: Tu ocupación en temporada baja"}' \
  --config /Users/clawdbot/clawd/config/mcporter.json
```

### Tasks file
File: `tasks.md`
- Update lead status after significant movement (reply received, bounce, all-routes-dead)

---

## 11. Per-Campaign Metrics (Shields Principle 6)

**Track separately for each campaign batch** (Tier 1 developers, Yucatan/QR, re-engagement, etc.):

| Metric | Definition | Target |
|--------|-----------|--------|
| Sent | Total emails dispatched | — |
| Delivered | Successful delivery (no bounce) | >90% |
| Open rate | Recipient opened the email | >40% |
| Reply rate | Any human reply received | >10% |
| Positive reply rate | Reply with interest / request for info | >5% |
| Call conversion | Positive reply → successful call | >80% |
| Deal rate | Warm call → deal | >20% |

If a campaign gets <5% reply rate on 10+ sends, change the subject line angle.

---

## 12. What to Scale (Shields Principle 7)

**Track per angle and per touch which performs best:**

| Question | Signal |
|----------|--------|
| Which pain-point angle gets most opens? | Change subject to that angle |
| Which touch gets most replies? | 3-5 touches minimum for every lead |
| Which company size converts best? | Focus future pipeline there |
| Which region replies most? | Double down on that geography |

**Review per-campaign metrics weekly.** Allocate 80% of sending to what's working, 20% to testing new angles.

---

## 13. File Structure Reference

| File | Purpose | Authority Level |
|------|---------|-----------------|
| `outreach-sop.md` | **SOP you're reading now** — canonical process | Source of truth |
| `thread-tracker.json` | Machine-readable thread state | Source of truth (state) |
| `thread-tracker.md` | Human-readable thread view | Mirror of .json |
| `drafts/*.md` | Individual draft email content | Advisory only |
| `templates/cold-email-templates.md` | Base template reference | Reference only |
| `leads/master-leads.json` | All 43+ leads with type, source, status | Source of truth (leads) |
| `leads/hot-prospect-angles.md` | Deep research for hot prospects | Reference |
| `sequences/re-engagement-queue.md` | Re-engagement leads | Action queue |
| `sent/tracking.csv` | Send log | Append-only log |
| `../tasks.md` | Business task pipeline | Source of truth (tasks) |
| `scripts/send-sequence.mjs` | Send script | Run via CLI |

---

## 14. Quick Reference — Before Every Send

```
□ Read tasks.md + thread-tracker.md (current state)
□ Read this SOP (rules are in here)
□ Match lead to best pain-point angle
□ Verify social proof in Zoho Books (never invent)
□ Write email body (3 paragraphs max)
□ Get subject approved (<40 chars, pain point specific)
□ Send via send-sequence.mjs (5 min between sends)
□ Log to tracking.csv
□ Update thread-tracker.json
□ **Check Bigin for existing contact** (Bigin_searchRecords by email)
□ **Push to Bigin** (create Contact + Deal, or link to existing contact)
□ Queue next touch in sequence
```

---

## 15. Deprecation Notes

This document replaces:
- `outreach-rules.md` — content absorbed here, file retained with deprecation header
- `sequences/3-touch-sequence.md` — expanded from 3 to 5 touches, content absorbed here
- `SKYE-HANDOFF.md` — process absorbed here, TODO list is session-specific and not SOP

If any of those files contradict this SOP, this SOP wins.
