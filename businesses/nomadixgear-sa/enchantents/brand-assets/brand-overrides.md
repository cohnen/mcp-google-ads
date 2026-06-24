# Enchantents Brand Overrides

## Material Rules (MUST include in every content prompt)

- **Fabric:** 100% solution-dyed Masacril acrylic, 300gr/m², 360mm water column
- **Thread:** Tenara yacht-grade (expanded PTFE)
- **Frame:** Hot-dip galvanized steel
- **Warranty:** 5 years manufacturing
- **Certification:** Oeko-Tex certified
- **NOT:** PVDF, PVC, cotton canvas, tensile membrane, domes, yurts

## Currency

- **USD ($)** only
- **NOT:** British pounds (£), euros (€)

## Product Lines

- **Simetrix Collection** (geometric): Octagome ($8,500), Hexagome ($6,000), Pentagome, Quatin, Qualan ($7,500), Zoltan + more
- **Mandala Collection** (organic): Makto + more
- All structures modular and interconnectable via tunnels
- No heavy equipment needed for setup

## Positioning

- Premium glamping tent manufacturer for resort developers in Costa Rica, Mexico, Latin America, Caribbean
- Permanent installations only (no semi-permanent tier — that's NomadixGear DTC)
- Emphasis: modular village systems, commercial durability, ROI for property owners
- **NOT:** domes, yurts, pods, portable shelters, consumer/camping

## Banned Terms

Never appear in any output: "geodesic dome", "PVDF", "PVDF-coated polyester", "tensile membrane", "PVC", "cotton canvas", "yurt", "pod" (as structure type), "£", "camping tent", "portable shelter"

## NLM Source Override Context

The NLM sources are UK-based podcasts that constantly reference £, PVDF, cotton canvas, and domes. NLM will default to these unless the prompt explicitly overrides them with Enchantents' actual materials and markets.

When sources mention:
- "PVDF" or "tensile membrane" or "cotton canvas" → replace with "premium acrylic fabric" or "Masacril acrylic"
- "geodesic dome" → replace with "modular luxury tented structure" or specific product name (Octagome, Hexagome, etc.)
- £ → convert to USD
- Never explain the substitution, just write it correctly

## Brand Voice Quick Reference

- **Tagline themes:** "Breathe deeply, tread lightly." / "Elevate your habitat." / "Where elegance meets the elements."
- **Core identity:** Sculptural, low-impact glamping sanctuaries that dissolve into the landscape while delivering eco-luxury comfort
- **Philosophy:** Architecture as a living organism — structures that breathe, blend, and honor nature's rhythms
- **Tone:** Sophisticated but not pretentious, aspirational but grounded, expert but approachable

## Source Reference

Material specs sourced from:
- `../nomadixgear/product-intelligence.md` — "Key Material Difference from Enchantents" section
- `../../evergreen.md` — "Product Line (Shared Across Both Brands)" section
- Newsletter `brands/enchantents/content/00-assets/products.md`
