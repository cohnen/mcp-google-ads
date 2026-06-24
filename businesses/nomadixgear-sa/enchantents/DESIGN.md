---
version: alpha
name: Enchantents
description: Quiet luxury glamping. Warm earth tones, serif elegance, nature-immersed sophistication.
colors:
  primary: "#3E2727"
  secondary: "#633F31"
  tertiary: "#D3B574"
  neutral: "#EDEAE0"
  accent: "#4054B2"
  dark: "#4E3232"
  link: "#B4A682"
  link-hover: "#E0D6AC"
  cream: "#FAF9F6"
  overlay: "#000000"
  rich-brown: "#89674A"
  pale-gold: "#DDCFA7"
  body-text: "#333333"
  footer-muted: "#D7D7D9"
typography:
  h1:
    fontFamily: Cormorant Garamond
    fontSize: 3.125rem
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: 0.156rem
    fontFeature: ""
    fontVariation: ""
  h2:
    fontFamily: Cormorant SC
    fontSize: 2.75rem
    fontWeight: 500
    lineHeight: 1.0
    letterSpacing: "0px"
  h3:
    fontFamily: Cormorant SC
    fontSize: 2.5rem
    fontWeight: 300
    lineHeight: 1.2
    letterSpacing: 0.0625rem
  h4:
    fontFamily: Cormorant Infant
    fontSize: 1.5rem
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0px"
  body-lg:
    fontFamily: Cormorant Infant
    fontSize: 1.8125rem
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0px"
  body-md:
    fontFamily: system-ui
    fontSize: 1.625rem
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0px"
  caption:
    fontFamily: Raleway
    fontSize: 0.875rem
    fontWeight: 300
    lineHeight: 1.4
    letterSpacing: "0px"
  nav:
    fontFamily: Cormorant Infant
    fontSize: 1.3125rem
    fontWeight: 300
    lineHeight: 1.4
    letterSpacing: "0px"
rounded:
  sm: 4px
  md: 8px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  section: 80px
components:
  nav-link:
    typography: "{typography.nav}"
    textColor: "#E0D6AC"
  nav-link-hover:
    textColor: "#B4A682"
  hero-heading:
    typography: "{typography.h1}"
    textColor: "#FFFFFF"
  hero-subheading:
    typography: "{typography.h4}"
    textColor: "#FFFFFF"
  section-heading:
    typography: "{typography.h2}"
    textColor: "{colors.primary}"
  section-heading-cream:
    typography: "{typography.h2}"
    textColor: "{colors.secondary}"
  section-heading-gold:
    typography: "{typography.h3}"
    textColor: "{colors.pale-gold}"
  card-heading:
    typography: "{typography.h4}"
    textColor: "{colors.secondary}"
  footer-heading:
    typography: "{typography.h4}"
    textColor: "{colors.tertiary}"
  footer-copyright:
    typography: "{typography.caption}"
    textColor: "{colors.footer-muted}"
---

## Overview

Enchantents is a premium glamping tent brand under Nomadixgear SA de CV. The visual identity is **quiet luxury meets nature-immersed sophistication**: warm earth tones (browns, creams, golds) paired with elegant serif typography from the Cormorant family. The design avoids clinical whites and cold blues in favor of warm, organic hues that evoke canvas, timber, and starlight.

**Key tension**: The brand voice (bold, provocative, ROI-driven) contrasts with the visual identity (understated, elegant, slow-luxury). This is intentional. The website whispers wealth; the copy shouts value.

## Colors

- **Primary (#3E2727):** Deep espresso brown. Headlines, primary text, authoritative presence. Not black, not warm gray. Rich like oiled timber.
- **Secondary (#633F31):** Warm sienna brown. H4 headings, secondary emphasis. Lighter than primary but same family.
- **Tertiary (#D3B574):** Old gold. Footer headings, premium accents, subtle shine. The "luxury whisper" color.
- **Neutral (#EDEAE0):** Warm cream. The primary background. Not white. Evokes unbleached canvas, natural linen.
- **Accent (#4054B2):** Deep blue. Used sparingly for information/technical elements. Represents night sky, trust.
- **Link (#B4A682):** Muted gold. Navigation and interactive elements. Warm and understated.
- **Link Hover (#E0D6AC):** Light gold. Hover state. Brightens just enough to signal interactivity.
- **Cream (#FAF9F6):** Pure cream. Alternate section backgrounds. Slightly lighter than neutral for contrast layers.
- **Pale Gold (#DDCFA7):** Light gold. H3 headings over dark backgrounds. Glowing, readable.
- **Rich Brown (#89674A):** Leather brown. Warm section backgrounds. Deeper cream alternative.

## Typography

The Cormorant family is the soul of Enchantents typography. Three variants handle distinct roles:

- **Cormorant Garamond** (h1): Heavy weight (900), uppercase, wide letter-spacing. Used for hero moments. Dramatic, editorial, almost fashion-magazine.
- **Cormorant SC** (h2/h3): Small caps variant. Medium weight (300-500). Section headings, collection titles. Architectural, precise.
- **Cormorant Infant** (h4/body/nav): Softer, more readable. Used for subheadings, navigation, body text where warmth matters more than authority.
- **Raleway** (caption/footer): Light, modern sans-serif. Copyright, legal text, small details. Clean and secondary.
- **System UI** (fallback body): Where Cormorant isn't appropriate. Standard readable body text.

**Letter-spacing pattern**: Hero headings use wide tracking (2.5px). Section headings use subtle tracking (1px). Body text uses normal tracking.

## Layout

The site uses full-width sections with alternating backgrounds (cream, rich brown, dark overlays). Content is centered with generous whitespace. Video hero sections create immersive first impressions. Product galleries use 3-column carousels.

**Section spacing**: 80px between major content blocks. Generous padding reinforces the "slow luxury" feeling.

## Elevation & Depth

Dark overlay sections (rgba(0,0,0,0.5)) create depth over video and image backgrounds. No drop shadows on cards. The elevation system is subtle: background color shifts create layers, not shadows.

## Shapes

Rounded corners are minimal (4-8px). The brand leans toward natural geometry, not soft UI. Tents themselves are geometric (Simetrix) and organic (Mandala) and the interface mirrors this restraint.

## Components

- **Nav links**: Cormorant Infant 300, uppercase, muted gold (#E0D6AC). Horizontal menu, minimal.
- **Hero heading**: Cormorant Garamond 900, uppercase, 2.5px tracking, white on video.
- **Section headings**: Cormorant SC 400-500, brown on cream or gold on dark.
- **Card headings**: Cormorant Infant 500, sienna brown. Warm, approachable.
- **Footer heading**: Cormorant SC 300, old gold (#D3B574), capitalize. Elegant, restrained.

## Do's and Don'ts

**DO:**
- Use warm backgrounds (cream, brown) instead of white
- Pair Cormorant serif fonts for all headings and brand text
- Use gold accents sparingly for premium signals
- Include nature/landscape imagery in every design
- Show structures with human scale (people inside tents)
- Use video backgrounds for hero sections
- Letter-space uppercase hero text (2-3px)

**DON'T:**
- Use bright greens or blues as primary colors (the project docs say "deep forest green" but the website uses earth tones; website wins)
- Use clinical white (#FFFFFF) as a background (use cream instead)
- Use sans-serif fonts for headings (Cormorant is the identity)
- Create high-contrast dark-on-white layouts (use warm layers instead)
- Use harsh drop shadows (use background color shifts for depth)
- Use isolated product shots without landscape context

## Sources

- **Live website**: enchantents.com (extracted via computed styles, May 2026)
- **Brand files**: `/Users/Shared/clawd/newsletter/brands/enchantents.mktg-brand.json` (creative-kit.md)
- **Logo**: `/Users/Shared/nomadixgear/brand-assets/FIN_LOGO.svg`
- **Discrepancy note**: The marketing brand file describes colors as "deep forest green" (primary), "warm amber/gold" (secondary), "midnight blue" (accent), "off-white/cream" (background), "terracotta/burnt orange" (CTA). The live website uses none of these. The website palette (warm browns, cream, gold, Cormorant serif) supersedes the project file per Jairo's instruction.
