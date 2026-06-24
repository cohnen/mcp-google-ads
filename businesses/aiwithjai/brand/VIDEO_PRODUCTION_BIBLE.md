# Video Production Bible — AIwithJai

> **Last updated**: 2026-05-19
> **Updated by**: Hermes (initial creation from NLM pipeline run)
> **Purpose**: Brand-agnostic production intelligence for all AIwithJai video content. Any agent running the YouTube→NLM pipeline reads this file and applies these rules to ensure visual consistency across every episode.

---

## What Is This File?

This is the single source of truth for visual production rules when creating video content for AIwithJai. It is brand-agnostic: it defines the look, feel, characters, environments, and consistency rules that apply regardless of the specific video topic. The `youtube-notebooklm-gap-video-pipeline` skill reads this file at Phase 4 (script generation) and Phase 7+ (thumbnail, avatar, production) to inject brand consistency without hardcoding it into the skill itself.

Other brands (NomadixGear, Enchantents, NatureShares) should have their own `VIDEO_PRODUCTION_BIBLE.md` following the same schema.

---

## Character Bible

### Main Character: "The Founder" (Brand-Agnostic Name)

| Attribute | Value |
|-----------|-------|
| Role | Solo founder/operator, the viewer's proxy |
| Age range | 30-35 |
| Build | Athletic/lean |
| Ethnicity | Mixed (East Asian + Caucasian) — represents global founder audience |
| Wardrobe | Charcoal grey long-sleeve performance shirt (collar up), black slim technical pants, black smartwatch with rugged strap |
| Hair | Short tapered fade, neatly trimmed 3-day stubble |
| Accessories | Smartwatch on left wrist only, no rings, no necklace |
| Consistency rule | **Outfit never changes within a single video** = one continuous Deep Work session. Across episodes, wardrobe may vary but build/ethnicity/accessories must remain consistent |

#### Emotional Beats (reused across episodes)

| Beat | Expression | When Used |
|------|-----------|-----------|
| Frustration | Tight jaw, rubbing temples, staring at error | Hook / Problem sections |
| Revelation | Eyes widening, slight smirk | First "it works" moment |
| Flow State | Calm, rhythmic typing, leaning back with coffee | Results sections |
| Confidence | Direct eye contact, slight nod | CTA sections |

### Secondary Character: "The Agent Avatar"

| Attribute | Value |
|-----------|-------|
| Name | Inky (brand-specific, change per brand) |
| Visual | Minimalist glowing cyan 2D ghost icon |
| Behavior | Pulses during Observe-Think-Act loops, dims when waiting for approval |
| Consistency rule | Always same cyan `#00FFFF`, always same ghost shape, always 2D (never 3D) |

---

## Environment Bible

### Primary Location: "The Deep Work Den"

| Element | Specification |
|---------|--------------|
| Room size | 12' × 15' minimalist home office |
| Wall color | Matte Navy `#0B132B` |
| Floor | Dark concrete or dark hardwood (never carpet) |
| Desk | Standing desk, walnut top `#3C2A21`, black steel legs |
| Chair | Ergonomic office chair, black fabric with cyan accent `#00FFFF` |
| Monitor | 49" ultrawide, primary light source in night scenes |
| Window | One window, left side of frame, blue hour or golden hour only |
| Time of day | Late night / blue hour (default). Sunrise only in Results/CTA scenes |
| Clutter level | Minimal. Only approved props on desk |

### Consistent Environmental Details (never change within episode)

- Same desk, same chair, same monitor layout
- Same coffee mug position (right side of desk)
- Same keyboard position (centered to monitor)
- Same window placement (frame left)
- Lighting direction: key from monitors (cyan), rim from warm lamp (2700K, frame right, out of focus)

---

## Visual Language Rules

### Color Grading

| Parameter | Value |
|-----------|-------|
| LUT name | "Cyber-Noir" |
| Contrast | High (crushed blacks, preserved highlights) |
| Shadow tint | Deep cyan |
| Skin tone | Slight orange warmth, preserved from crushing |
| Saturation | 85% |

### Camera

| Parameter | Value |
|-----------|-------|
| Default lens | 35mm prime feel |
| Depth of field | Deep for wide shots (f/8), shallow for ECU (f/1.8) |
| Movement | Mostly static or slow motorized dolly. No handheld shake |
| Aspect ratio | 2.39:1 anamorphic cinema (YouTube letterbox) |

### Typography

| Context | Font | Weight | Color | Size | Transform |
|---------|------|--------|-------|------|-----------|
| Headers / Impact text | Inter | Semi-Bold | Cyan `#00FFFF` | Large | ALL-CAPS |
| Code / Terminal | JetBrains Mono | Medium | White `#FFFFFF` | Medium | Normal |
| Error / Alert text | Inter | Bold | Red `#FF0000` | Medium | ALL-CAPS |
| Results / Metrics | Inter | Bold | Gold `#D4AF37` | Large | Normal |

### Animation Style

- **Diagrams**: Progressive disclosure — elements appear tier by tier, not all at once
- **Text overlays**: "Glitch-type" — characters appear rapidly left-to-right with brief glitch distortion
- **Screen recordings**: Real-time or 2x speed, never time-lapse blur
- **Architecture diagrams**: 3D glass panels floating in dark space, connected by neon lines

### Transition Library (only these 4 used)

| Transition | When Used | Description |
|------------|-----------|-------------|
| Glitch Cut | Physical world ↔ Digital world | Frame tears horizontally, 2-frame glitch, hard cut |
| Match Cut | Prop → Icon | Object in frame becomes digital equivalent (coffee mug → heartbeat icon) |
| Fade to Black | End of section, tonal shift | 0.5s cross-dissolve to black |
| Hard Cut | Within same world | Straight cut, no transition effect |

---

## Prop Continuity Checklist

| Prop | Description | Position | Rule |
|------|-------------|----------|------|
| Coffee mug | Matte black, white LED ring glowing at base | Right side of desk, near monitor edge | Never empty, never moved, LED always on |
| Keyboard | Black aluminum body, cyan keycaps `#00FFFF`, coiled cable | Centered to monitor | Keys visible in ECU, never obscured |
| Smartwatch | Titanium finish, rugged strap | Left wrist | Always glowing/pulsing during notification shots |
| Chair | Black fabric, cyan back accent | Square to desk, never angled | Same position all scenes |
| Standing desk | Walnut top `#3C2A21`, black legs | Center frame for wide shots | Zero clutter except mug + keyboard |

---

## Color Hex Master List

| Role | Hex | Applied To |
|------|-----|-----------|
| AI Glow / Primary Accent | `#00FFFF` | Monitor glow, text headers, folder icons, agent avatar, keycap accent |
| Success / Results | `#D4AF37` | Metrics, 37x stats, 7-week stats, CTA highlights |
| Error / Alert | `#FF0000` | Hook errors, warnings, failed execution |
| Environment / Walls | `#0B132B` | Room walls |
| Environment / Desk | `#3C2A21` | Walnut desk top |
| Wardrobe / Shirt | `#36454F` | Charcoal grey shirt |
| UI Background | `#121212` | Terminal, VS Code, dashboard backgrounds |
| Text / Primary | `#FFFFFF` | Code text, body text, instructional text |
| Text / Headers | `#00FFFF` | On-screen impact text (same as primary accent) |
| Approval / Green | `#00FF00` | Discord Approve button, success states |
| Discord Blue | `#5865F2` | Discord interface accent |
| Skin Tone Range | `#C58C85` to `#8D5524` | Founder character skin |
| Rim Light (warm) | 2700K tungsten | Out-of-focus lamp, frame right |
| Blue Hour (window) | ~6500K cool | Window light, frame left |
| Sunrise (S23 only) | 5600K golden | Window, results scenes only |

---

## Negative Prompts (comprehensive)

> **NEVER APPEAR in any AIwithJai video frame:**
>
> Bright sunny offices, white walls, daylight outside windows (except sunrise in Results/CTA), casual colorful clothing (no t-shirts, no shorts, no hoodies), multiple people in frame, cartoon style, 3D clay renders, corporate Memphis style, stock photo aesthetic, messy cables, visible brand logos (except approved props), watermarks, low-resolution textures, distorted hands, extra fingers, blurry text on screens (all screen text must be sharp monospaced), floating UI that is not glowing, gradient backgrounds, pastel colors, cheerful office environments, conference rooms, whiteboards with sticky notes, people shaking hands, laptop stickers visible, coffee shop settings, outdoor shots (except through window), fast handheld camera movement, fisheye lens, tilt-shift, bloom/glow filters on faces, anamorphic lens flare on subjects (only on backgrounds), visible microphone or recording equipment, stock music that sounds like corporate training, robotic AI voice without warmth.

---

## Shot Type Reference

| Abbreviation | Meaning | Use Case |
|-------------|---------|----------|
| ECU | Extreme Close-Up | Eyes, fingers, specific UI elements |
| CU | Close-Up | Face, single object |
| MCU | Medium Close-Up | Head and shoulders, phone in hand |
| MS | Medium Shot | Upper body at desk, typing |
| WS | Wide Shot | Full desk setup, room context |
| Overhead | Top-down | Desk surface flat lay |
| Screen | Screen Recording | Terminal, VS Code, Discord, dashboards |
| POVR | POV / First Person | Holding phone, seeing notifications |
| Animation | Motion Graphic | Diagrams, architecture, data viz |

---

## Sound Design Palette

| Element | Description | When Used |
|---------|-------------|-----------|
| Mechanical keyboard | Bass-heavy click | All typing shots |
| Cinematic hum | Low sustained tone | Problem/transition sections |
| Red alert chirp | Short sharp electronic beep | Error messages, failures |
| Discord ping | Familiar notification sound (deeper pitch) | Approval notifications |
| Digital unlock | Soft electronic "access granted" | Folder reveals, architecture diagrams |
| Clock tick / Heartbeat | Rhythmic mechanical pulse | Cron job sections, 24/7 operation |
| Orchestral swell | Low strings building | Results sections |
| Synth pad | Upbeat, tech-optimist | CTA sections |
| Wind-down | Distorted deceleration | Code scrolling, failure sequences |

---

## Schema for Other Brands

When creating a `VIDEO_PRODUCTION_BIBLE.md` for another brand (NomadixGear, Enchantents, NatureShares), follow this exact section order:

1. What Is This File?
2. Character Bible (main character + agent avatar)
3. Environment Bible
4. Visual Language Rules (color grading, camera, typography, animation, transitions)
5. Prop Continuity Checklist
6. Color Hex Master List
7. Negative Prompts
8. Shot Type Reference
9. Sound Design Palette

Each brand customizes: character look, wardrobe, environment, accent color, typography, and sound palette. The *structure* stays the same so the skill can parse it consistently.

---

## Change Log

| Date | What Changed | Who |
|------|-------------|-----|
| 2026-05-19 | Initial creation from NLM pipeline production run | Hermes |
