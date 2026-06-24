---
version: alpha
name: NomadixGear
description: Rugged adventure meets refined craft. Earth tones, serif authority, outdoor permanence.
colors:
  primary: "#B8AA9D"
  secondary: "#381919"
  tertiary: "#E0E09D"
  neutral: "#DBDABE"
  accent: "#071D9B"
  dark: "#212121"
  deep-brown: "#6B6349"
  muted-olive: "#A5A289"
  olive-dark: "#2D2D0A"
  warm-overlay: "#3A2400"
  rich-overlay: "#544735"
  white: "#FFFFFF"
typography:
  h1:
    fontFamily: Amiri
    fontSize: 3.5rem
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: 0.175rem
  h3:
    fontFamily: Amiri
    fontSize: 2rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0.1rem
  h4:
    fontFamily: Amiri
    fontSize: 1.125rem
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0.056rem
  body-md:
    fontFamily: Junge
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0px"
  nav:
    fontFamily: Junge
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0px"
  button:
    fontFamily: Junge
    fontSize: 0.8rem
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0px"
  accent:
    fontFamily: Julius Sans One
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0px"
rounded:
  sm: 5px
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
    textColor: "{colors.primary}"
  hero-heading:
    typography: "{typography.h1}"
    textColor: "#FFFFFF"
  hero-heading-accent:
    typography: "{typography.h1}"
    textColor: "{colors.tertiary}"
  hero-subheading:
    typography: "{typography.h3}"
    textColor: "#FFFFFF"
  product-heading:
    typography: "{typography.h1}"
    textColor: "{colors.tertiary}"
  product-subheading:
    typography: "{typography.h3}"
    textColor: "#FFFFFF"
  button-primary:
    backgroundColor: "{colors.warm-overlay}"
    textColor: "#FFFFFF"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: 10px 16px
  header-link:
    typography: "{typography.h4}"
    textColor: "{colors.secondary}"
  banner-text:
    typography: "{typography.accent}"
    textColor: "#FFFFFF"
---

## Overview

NomadixGear is the DTC consumer brand and commercial face of Nomadixgear SA de CV. Where Enchantents whispers luxury, NomadixGear speaks utility and adventure. The visual identity uses **warm earth tones with an adventurous, rugged character**: taupe navigation, olive-beige backgrounds, and a distinctive pale yellow accent for headings over dark imagery. Amiri serif gives headings an explorer's authority; Junge sans-serif handles navigation and body with sturdy readability.

**Brand relationship**: NomadixGear is the parent/commercial brand. Enchantents is the premium B2B sub-brand. They share warm earth tones but differ in typography and mood. NomadixGear = explorer; Enchantents = architect.

## Colors

- **Primary (#B8AA9D):** Warm taupe. Navigation, primary interface elements. Earthy, weathered, like sun-bleached canvas.
- **Secondary (#381919):** Deep mahogany red-brown. Header elements, links. Dark, warm, authoritative.
- **Tertiary (#E0E09D):** Pale yellow-gold. Product headings over dark backgrounds. The "lantern light" color. Highly distinctive to NomadixGear.
- **Neutral (#DBDABE):** Warm beige. Section backgrounds. Sand, dried grass, outdoor earth.
- **Accent (#071D9B):** Deep navy blue. Newsletter overlay, info elements. Night sky accent.
- **Dark (#212121):** Near-black. Footer, deep overlays. Darker and cooler than Enchantents' black.
- **Deep Brown (#6B6349):** Leather brown. Dark section backgrounds. Rich, warm.
- **Muted Olive (#A5A289):** Sage. Secondary backgrounds, muted elements. Natural, outdoorsy.
- **Olive Dark (#2D2D0A):** Deep olive. Darkest backgrounds. Forest floor, deep shadow.
- **Warm Overlay (#3A2400):** Deep amber-brown. Button backgrounds, overlays. Semi-transparent warmth.

## Typography

NomadixGear uses a simpler type hierarchy than Enchantents:

- **Amiri** (all headings): Single serif family for h1-h4. Uppercase with generous letter-spacing (1-3px). The weight stays at 400 throughout, relying on size and spacing for hierarchy rather than weight. This creates a uniform, authoritative voice.
- **Junge** (nav/body/buttons): The workhorse sans-serif. Bold for navigation (700), regular for body (400), extra-bold for buttons (700). Sturdy and readable.
- **Julius Sans One** (accent): Used sparingly for banner text and decorative elements. Elegant, architectural caps.

**Letter-spacing pattern**: All headings are uppercase with proportional tracking (h1 = 2.8px, h3 = 1.6px, h4 = 0.9px). This "carved inscription" style is the brand's typographic signature.

## Layout

Full-width sections with immersive image/video backgrounds. Products are presented as large hero cards with overlay text. The layout is more visual and less text-heavy than Enchantents. Horizontal scrolling sections for product variations (colors/sizes).

**Distinctive element**: The product hero pattern (huge heading + subheading over lifestyle photography) is NomadixGear's signature layout.

## Elevation & Depth

Heavier use of overlays than Enchantents: rgba(0,0,0,0.4) over images, semi-transparent brown buttons. The "warm overlay" (#3A2400 at 43% opacity) on buttons is distinctive. Depth comes from layered photography, not UI shadows.

## Shapes

Similar minimal rounding (5px default). Slightly more utilitarian feel than Enchantents. Cards and buttons use small radius, keeping the "expedition gear" aesthetic.

## Components

- **Nav links**: Junge 700, uppercase, taupe (#B8AA9D). Bold and legible.
- **Hero heading**: Amiri 400, uppercase, 2.8px tracking, white on dark imagery.
- **Hero accent heading**: Amiri 400, uppercase, pale yellow (#E0E09D) on dark. The signature product title style.
- **Product subheading**: Amiri 400, uppercase, 1.6px tracking, white.
- **Primary button**: Warm brown overlay background, white Junge 700 text, 5px radius, 10px padding.
- **Header links**: Amiri 400, uppercase, 0.9px tracking, dark mahogany (#381919).
- **Banner text**: Julius Sans One, white. Decorative top-bar callouts.

## Do's and Don'ts

**DO:**
- Use Amiri for ALL headings (it's the one-heading-family brand)
- Uppercase all headings with proportional letter-spacing
- Use pale yellow (#E0E09D) for headings over dark/photographic backgrounds
- Layer warm semi-transparent overlays on photography
- Use immersive full-width product photography
- Use Junge 700 for navigation (bold and readable)
- Create "lantern light" contrast: pale yellow text on dark imagery

**DON'T:**
- Mix heading font families (Amiri only, no Cormorant here)
- Use the Enchantents gold (#D3B574) as it's a different brand
- Use light/cream backgrounds as extensively as Enchantents (NomadixGear is darker)
- Forget letter-spacing on uppercase headings (it's essential, not optional)
- Use drop shadows on UI elements (use photographic depth instead)
- Use sans-serif for any heading context (Amiri is non-negotiable)

## Sources

- **Live website**: nomadixgear.com (extracted via computed styles, May 2026)
- **Brand files**: `/Users/Shared/clawd/newsletter/brands/nomadixgear.com/`
- **Logo**: `/Users/Shared/nomadixgear/brand-assets/FIN_LOGO.svg` (shared with Enchantents)
- **Discrepancy note**: The marketing brand file for Enchantents describes a shared "Nomadixgear" visual identity with colors like "deep forest green" and "warm amber/gold". The live NomadixGear website uses a different palette (taupe, mahogany, pale yellow, olive-beige). The website palette supersedes per Jairo's instruction. The two brands (Enchantents and NomadixGear) share earth-tone DNA but have distinct palettes and typography.
