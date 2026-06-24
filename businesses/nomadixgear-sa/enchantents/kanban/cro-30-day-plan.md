# Enchantents CRO Execution — 30-Day Contact Page Plan

> Generated: 2026-06-01
> Framework: Andy Crestodina (CTAs + Trust + VOC)
> Persona sources: LJS Chichikan transcript, Destino Mio verified data, Nest CR secondary
> Constraint: Do NOT touch form action, field names, or SMTP routing

## Persona Brief (For All Copy Below)

### Segment A — Resort Developer (LJS Chichikan archetype)
- **Speak to**: Lorenzo Fluxá (vision/ROI), Lisa Jane Cross (aesthetics), Javier Vich (ops/durability)
- **Their language**: "Sustainable luxury", "TCO vs concrete", "ESG credentials", "proven case studies", "RevPAR", "turnkey vendor"
- **Pain**: Humidity rot in canvas <3yr, tight build timetable, differentiation in crowded eco-luxury market
- **Close with**: Marine-grade acrylic + Tenara thread (10-15yr), modular no-foundation install, faceted geometry for Instagram

### Segment B — Smaller Operator (Destino Mio archetype)
- **Speak to**: Gabriel Bejar (ROI/maintenance), Soizic Ávila (brand storytelling)
- **Their language**: "Mayan cosmovision meets barefoot luxury", "jungle-immersion", "minimise humidity maintenance"
- **Pain**: Canvas mildew, "domes feel alien to Mayan style", lead-time delays, protected irregular terrain
- **Close with**: Marine-grade acrylic, local-crew 5-day install, expansion pattern (1 unit → 6 more)

---

## Fix 1 (P0) — Replace "CONTACT US" Headline + Subhead
**Impact**: Highest. First thing visitors see. Currently zero value proposition.

**Current (in Elementor Heading widget):**
```
CONTACT US
Enchantents isn't just a supplier—it's your partner in crafting destinations...
```

**Replace with — Segment A version (default):**
```
H1: From 1 tent to 300 keys — without foundations
Sub: 34-unit resort operators trust us to deliver in under 3 weeks per batch. Tell us about your project.
```

**Segment B alternative (use for direct /contact links from social/ads):**
```
H1: Expand your glamping site without the concrete
Sub: Destino Mio in Tulum grew from 1 Octagome to 6 in 4 months. See if phased delivery works for you.
```

**Elementor instructions:**
- Edit the Heading widget above the form
- Set H1 to one of the above
- Set subhead below to the corresponding text
- Font: $heading-font (Cormorant), weight 700, color $brand-brown

---

## Fix 2 (P0) — Replace CTA Button Text
**Impact**: Highest. Directly affects click-through to form submission.

**Current**: `LET'S TALK`

**Replace with — Segment A:**
- Primary: `Get your custom ROI projection`
- Secondary (below form): `See if your site qualifies`

**Segment B:**
- Primary: `Calculate your phased delivery plan`
- Secondary: `Get a site-specific quote`

**Elementor instructions:**
- Edit the Form widget submit button text
- Set text, not generic
- Button bg: $brand-green (#5B7B3A), text white, weight 700
- Add hover: darken 10%

---

## Fix 3 (P0) — Add Social Proof Strip Above Form
**Impact**: High. Andy's framework: trust is the #1 conversion driver.

**Recommended element:** A 3-column row above the form with:

| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Icon: building | Icon: calendar | Icon: star |
| **80+** clients served | **34** units, one resort | **5-year** warranty |
| Across Mexico & Costa Rica | LJS Chichikan, Valladolid | On all permanent models |

**Copy source (verified from Zoho Books):**
- LJS Chichikan: 34 units, $8.75M MXN investment
- Destino Mio: Repeat buyer, expanded from 1 to 6 units in 4 months
- Habitas Bacalar: Repeat buyer (inner roofs)
- The Nest CR: Multiple units, 555+ acre sanctuary

**Elementor instructions:**
- Add a 3-column Icon Box row above the form Section
- Use Elementor Pro Icon Box widget
- Icons: building-o, calendar-check-o, star (Font Awesome)
- Center-align, no heavy borders — clean numbers sell themselves
- Font size 36px for numbers, 14px for description

---

## Fix 4 (P1) — Add Trust Signals Near Form
**Impact**: High. Reduces form abandonment.

**Add below the subhead, above the form — a single line:**
```
Typical response: < 4 hours. Your project stays confidential.
```

**Add next to submit button or below:**
```
No spam. No generic quotes. We'll ask about your site, timeline, and preferred models — then send a personalized projection.
```

**Elementor instructions:**
- Add a Text widget between subhead and form
- Font 13px, italic, $text-light color
- Add a small lock icon before "No spam" line

---

## Fix 5 (P1) — Consolidate to One Form
**Impact**: Medium-high. Currently two forms on the page creates confusion.

**Problem:** The top form (name/phone/email/models/use → "LET'S TALK") and bottom form (same fields + message → "Send") appear at different scroll depths with different buttons. Visitors don't know which to use.

**Solution:**
- Remove the bottom form entirely
- Keep only the top form
- Add a `Message` textarea to the top form (so it captures everything the bottom form does)
- Move the footer "Contact us" section's form to use the same top form instance (or remove the duplicate)

**If maintaining two forms on the long page is intentional:** Add microcopy: "Prefer to use this form? Same team, same response time."

**Elementor instructions:**
- Delete the second Form widget at the bottom
- Edit the first Form widget: add a "Your Message" textarea field (optional, not required)
- Ensure the Bigin CRM integration still maps the new field (test after change)

---

## Fix 6 (P1) — Streamline Model Checkboxes
**Impact**: Medium-high. 15+ checkbox options causes choice paralysis.

**Current:** 15 checkboxes: Hexagome, Octagome, Decagome, Megagome, Qualan, Quasar, Zoltan, Makto, Maktun, Makten, Maktutu, Tara, Dakini, Lasya, Tatun, Custom

**Replace with grouped dropdown (two-tier):**
```
Collection:      [Simetrix ▼] [Mandala ▼]
Models:          [Hexagome] [Octagome] [Decagome] [Custom]
Size preference: [4m / 5m / 7m / 10m / Not sure]
```

**If checkboxes must stay:** Add "Not sure yet — show me options" as the first/default option. Then group by collection with sub-headers.

**Persona insight:** Segment A knows their models ("I need 8 Octagomes"). Segment B doesn't ("I want a big round one"). Design for both.

**Elementor instructions:**
- In Form widget, change model field from Checkboxes to a Select + Multi-Select combination
- OR add a "Not sure" radio before the checkboxes: "Do you know your model? [Yes, show me models] / [No, recommend for me]"

---

## Fix 7 (P1) — Add WhatsApp CTA
**Impact**: Medium-high. Mexican/Latin American market runs on WhatsApp.

**Add prominently:**
```
🇲🇽 ¿Prefieres WhatsApp? Escríbenos directo
📱 +52 55 3426 4875
Respuesta típica: < 30 minutos
```

**Place:** Between the headline subhead and the form, as a toggle option.

**Persona insight:** Gabriel Bejar (Destino Mio) likely communicates via WhatsApp. Ops-level buyers (Miguel Vich, Carmen Martinez) prefer quick WhatsApp over email.

**Elementor instructions:**
- Add an HTML widget or Text widget
- Make the phone number a clickable wa.me link: https://wa.me/525534264875
- Green background pill button style
- Text: Spanish first (this is Mexico), English second

---

## Fix 8 (P1) — Surface Phone Number Near Form
**Impact**: Medium. Currently phone is only in page footer.

**Current:** Footer only.

**Add next to the form (right column or above submit):**
```
📞 +52 55 3426 4875
Or call us — we pick up in 2 rings during business hours (CST)
```

**Elementor instructions:**
- Add to the right side of the form section, or below the submit button
- Use an Icon List widget or Text widget
- Small font, muted color, not competing with CTA

---

## Fix 9 (P2) — Add Benefit Microcopy ("What Happens Next")
**Impact**: Medium. Reduces uncertainty anxiety that kills form starts.

**Add below the form fields, above submit:**
```
After you submit:
1. We review your project scope and site requirements
2. We send a personalized quote with model options (typically < 4 hours)
3. We offer a free site consultation call

No pressure. Just data.
```

**Persona insight:** Lorenzo Fluxá needs to know what the process looks like before committing his time. Javier Vich wants the TCO sheet fast. Set expectations.

**Elementor instructions:**
- Add a Text widget between the form fields and the submit button
- Use a numbered list format
- Font 12-13px, $text-light, italic for the last line

---

## Fix 10 (P2) — Add Objection Handling Near Form
**Impact**: Medium. Preemptively answers "Is this for me?" before they bounce.

**Add as a collapsible FAQ accordion above or below form:**

| Question | Answer (Persona-driven) |
|----------|------------------------|
| "How long do these tents last in humidity?" | 10-15 years. Marine-grade acrylic + Tenara thread (same material used in yacht covers). Proven at LJS Chichikan (34 units, Valladolid) through 5 hurricane seasons. |
| "Can I start with 1 tent and expand?" | Yes. Destino Mio in Tulum started with 1 Octagome and expanded to 6 units in 4 months. Our modular village system is built for phased delivery. |
| "How fast can I get installed?" | Pre-fabricated frames ship flat. Local crew installs in under 5 days per unit. A 10-unit pilot can go from PO to turnkey in under 8 weeks. |
| "What's the all-in cost per key?" | Depends on size, customization, and site access. Budget range: US$15K-50K per unit. We'll send a personalized projection. |

**Persona insight:** Every objection here is lifted directly from the LJS Chichikan and Destino Mio transcripts. These are real hesitations, not theoretical.

**Elementor instructions:**
- Use Elementor Pro Toggle widget or Accordion widget
- Keep closed by default
- Place above the form OR in a right sidebar column next to the form

---

## Fix 11 (P2) — Add Segment-Specific Messaging
**Impact**: Medium. Currently the page treats all visitors identically.

**Add a two-tab or two-card selector before the form:**

```
I am a:  [Resort Developer]  [Independent Operator]
```

**If resort developer selected, show:**
- Copy referencing LJS Chichikan scale, TCO vs concrete, turnkey vendor, ESG data sheets
- CTA: "Get your custom ROI projection"

**If independent operator selected, show:**
- Copy referencing Destino Mio growth, phased delivery, site-specific quotes, WhatsApp CTA
- CTA: "Calculate your phased delivery plan"

**If two-tab not feasible (custom Elementor dev), use separate landing pages:**
- enchantents.com/contact/developers → Segment A copy
- enchantents.com/contact/operators → Segment B copy

**Elementor instructions:**
- Requires custom JS or Elementor Pro Tabs widget
- Alternative: Create two separate pages with different forms, route from nav/ad links

---

## Fix 12 (P3) — Minimize Product Content Above Form
**Impact**: Low-medium. The second form is buried under 5000+ lines of modules/panels/roofs content.

**If the long product catalog is intentional on this page:** Keep it, but add a sticky "Jump to form" button at the top of the product section:
```
[Skip to quote request ↗]
```

**If the product catalog is accidentally on this page (e.g., wrong WordPress template):** Remove it entirely. The contact page should be a conversion page, not a catalog page.

**Better approach:** Move all module/panel/roof content to their respective product pages (octagome.com/modules, etc.) and link to those from the contact page.

**Elementor instructions:**
- Check if this content is set as "Contact" page template in WordPress
- If yes, the product content is likely from a shared template or page builder section
- Remove the section or set it to hidden on this specific page

---

## VOC Stress Test (Week 2-3)

After implementing the 12 fixes, validate copy against real client language:

**LJS Chichikan test phrases:**
- "Sustainable luxury with deep nature immersion"
- "TCO vs. conventional concrete casitas"
- "Proven case studies of high-end glamping that upped RevPAR"
- "Authenticity, craftsmanship, measurable ESG impact"

**Destino Mio test phrases:**
- "Mayan cosmovision meets barefoot luxury"
- "Private cenote swims, Melipona honey rituals, and jungle-immersion suites"
- "Minimise humidity maintenance"
- "Canvas safari tents on hardwood decks"

**Checklist:**
- [ ] Every headline and CTA uses action-oriented, low-commitment verbs (Andy CTA framework)
- [ ] Social proof is verified from Zoho Books (inventory quantities match reality)
- [ ] Objection answers cite real clients (LJS Chichikan, Destino Mio, Habitas, The Nest)
- [ ] "Tent" terminology only — no "dome" or "geodesic" (brand rule)
- [ ] Modular village system is referenced as the differentiator

---

## Measurement (Week 4)

Set up conversion tracking before implementing:

1. **Current baseline**: Form submissions per week (check Bigin CRM for last 30 days)
2. **Current bounce rate**: Google Analytics for /contact/ page
3. **Track after each fix**: Weekly form submissions
4. **Success target**: 2x form submissions within 30 days

---

## Implementation Order

| Week | Fixes | Effort | Impact |
|------|-------|--------|--------|
| Week 1 | 1 (Headline), 2 (CTA), 3 (Social proof), 4 (Trust signals), 8 (Phone) | 30 min | Highest |
| Week 2 | 5 (One form), 6 (Checkboxes), 7 (WhatsApp), 9 (Microcopy) | 1 hour | High |
| Week 3 | 10 (Objections), 11 (Segments) | 1-2 hours | Medium |
| Week 4 | 12 (Content cleanup), VOC validation, measurement | 1 hour | Low |
