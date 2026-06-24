---
claims:
  - id: claim_natureshares_goal
    text: Make $500,000+ to buy neighboring property and expand cloud forest.
    status: supported
    updatedAt: "2026-04-08"
    proof: "Stated by Jairo in multiple conversations"
  - id: claim_glamping_tents
    text: Always say "glamping tents", NEVER "geodesic domes".
    status: supported
    updatedAt: "2026-04-08"
    proof: "Jairo directive, enforced in AGENTS.md"
  - id: claim_memex_active
    text: Memex plugin is the active memory system, replacing Hippocampus.
    status: superseded
    updatedAt: "2026-05-20"
    proof: "Memex broke opencode sessions and was disabled. Replaced by Inkstone MCP (stdio, 30 tools)."
  - id: claim_inkstone_active
    text: Inkstone MCP is the active memory system, replacing Memex plugin.
    status: supported
    updatedAt: "2026-05-20"
    proof: "Configured in ~/.config/opencode/opencode.json as stdio MCP server. DB at ~/.inkstone/inkstone-full.db. Wiki at ~/clawd/wiki."
  - id: claim_mempalace_empty
    text: MemPalace directory structure exists but closets/drawers/rooms are EMPTY.
    status: supported
    updatedAt: "2026-04-14"
    proof: "ls ~/.kimaki-memory-vault/mempalace/ shows empty subdirectories"
---

# MEMORY.md - Long-Term Memory
*Every claim must have verifiable proof. Last distilled: 2026-05-04.*

---

## Important Context

**Natureshares Mission:** Make $500K+ to buy neighboring property, expand cloud forest (natureshares.lat).

**Nomadixgear (Enchantents):** Glamping tents (Octagome). NEVER say "geodesic domes". Lead flow: Google Ads → Zoho Bigin. Key contact: Juan Pablo (jmondragon@originamx.com). Agent: `nomadix`.

**Social Accounts:** @LinkedGraphix, @AIwithJai. Credentials in TOOLS.md.

**AI Products (Paused):** Starter Kit ($29), Prompts Bundle ($19), Builder Bundle ($38). All blocked on Vercel+Stripe. Zero-Key workaround in progress.

**Revenue:** $0 total. No products live yet.

**Strategic Pivot (2026-04-15):** Verticalized Agentic Accounting — pre-built agent stacks for verticals (dental, legal, restaurant), accounting as wedge. Research in `/Users/clawdbot/clawd/zero-key-v2/`.

---

## Memory System (Verified May 2026)

**Active:** Inkstone MCP replaced Memex (May 2026). Memex broke opencode sessions. Inkstone is stdio MCP with 30 tools: search, write, dream cycle (14 steps), graph traversal, NLM deep query, Gemini sync. DB at `~/.inkstone/inkstone-full.db`. Wiki at `~/clawd/wiki/`.

**Karpathy Wiki:** 46 pages at `/Users/clawdbot/clawd/wiki/`. Re-runnable via `wiki/ingest.py`.

**Memory Vault:** GitHub `jairodriguez/kimaki-memory-vault`, auto-syncs every 6h. Dead man's switch on push failure.

**Anti-Hallucination Rule:** Research documented as implementation is the #1 memory failure mode. Every entry needs source citation. No source = not trusted. (source: April 2026 audit)

---

## Hard-Won Lessons

**Content must match funnel ICP, not just taste.** Ant Protocol article scored 100 on taste but targets developers who won't buy a $999 audit. Our ICP is non-technical SMB owners. Content gatekeeper needs a "funnel fit" score. (source: ses_1a5edbb17ffe77, May 24)

**Stale claims kill trust.** The "Discord delivery down" outage was reported 5+ days after resolution. Always LIVE-TEST before reporting. (source: AGENTS.md 2026-05-03)

**Config is read-only.** chmod 444 on config files. All changes through Archie or scripts. Never edit directly. (source: 2026-02-15 incident)

**Active tasks = same-turn writes.** When Jairo changes task status, write to active-tasks.md in that same response. Never batch. (source: 2026-04-19)

**Never improvise writing. ALWAYS use skills.** Do not freehand articles, blog posts, or social content. Use seo-content, blog-worker, social-worker, direct-response-copy — they have guardrails, voice calibration, and truth checks. Improvising produces logical errors and generic AI slop. (source: Jairo directive 2026-05-31)

**X/Twitter blocks webfetch.** Use bird CLI, playwriter, or fxtwitter API. Never webfetch x.com URLs directly. (source: 2026-04-03)

**Bird CLI target:** @clawvershipps ONLY. Never post to @AIwithJai. Prefix with `env -u AUTH_TOKEN -u CT0`. Chrome profile for writes. ~50 tweets/day. (source: Technical lessons)

**Content delivery is mobile-first.** Drop publishable content directly in Discord, not as file references. Character limits are hard constraints. CTA goes in reply tweet, never main. (source: 2026-04-29)

**NLM = research only, Agent = writing.** NLM produces generic AI-slop for socials. Agent writes with voice and platform awareness. (source: 2026-04)

**Medium articles MUST go through writing pipeline before publish.** Never publish raw AI-generated drafts. Required: hook skill for titles, storytelling structure, humanizer pass for AI slop patterns (bold headers, rule of three, negative parallelisms, significance inflation). Publish script only saves as draft — still needs quality gate. (source: ses_19afc3aacffeiUCXjWDIhnS9FX, May 27 2026)

**Don't surface accepted/deferred items daily.** It erodes trust. Mark closed, note why, move on. (source: 2026-04-19)

**Session orphans:** Audit cron (`scripts/session-audit.mjs`) detects truncated sessions daily. Jairo solved recovery with cron. (source: 2026-05-04)

---

## Technical Notes

- **n8n:** Node 22 only (Node 25 fails `isolated-vm`). Run via pm2. `NODES_EXCLUDE="[]"` for executeCommand. Webhook: use `responseMode: "responseNode"`.
- **Kimaki bug DiscordAPIError[160004]:** Can't create thread on already-threaded message. Workaround: send new message.
- **Playwright:** `npx -y playwriter@latest -s <session_id> -e "code"` for remote Chrome.
- **Use `trash` not `rm`.** Always.
- **xurl** is the X/Twitter posting tool (not `bird`). Path: `/Users/clawdbot/.local/bin/xurl`. `bird` hits daily API limits and can't post. Use `xurl reply <tweet_id> "text"` or raw API `xurl -X POST /2/tweets -d '{...}'`.
- **Reply-Man:** Check tweet reply restrictions before drafting. Many high-follower accounts restrict replies to mentioned-only (403 error). Wastes drafts.

---

## WordPress Publishing

When posting to WordPress via REST API: **do NOT include the `<h1>` title in the content body.** WordPress templates inject the post title automatically, so including it in the content creates a duplicate heading.

## Elementor Page Editing via API

**NEVER install plugins on production sites without Jai's explicit approval.** Code Snippets plugin crashes enchantents.com.

**How to edit Elementor pages via REST API:**
1. Need a mu-plugin at `wp-content/mu-plugins/register-elementor-rest.php` (already deployed on enchantents.com)
2. Read data: `GET /wp-json/wp/v2/pages/{id}?context=edit` → `meta._elementor_data`
3. Write data: `POST /wp-json/clawd/v1/update-elementor/{id}` with `{ elementor_data_b64: base64(JSON) }`
4. **MUST base64-encode** the payload — WordPress `$wpdb->prepare()` rejects emoji/unicode as "invalid data"
5. Restore from revision: `POST /wp-json/clawd/v1/restore-elementor/{page_id}/{revision_id}`
6. After writing, clear Elementor cache: **Elementor > Tools > Regenerate CSS & Data**
7. Always test with clean ASCII data first, then apply real changes

**WP wpautop kills custom HTML.** WordPress auto-wraps content in `<p>` tags, mangling `<style>` blocks and divs. Fix: (1) use `page-blank.php` template, (2) minify all CSS into a single-line `<style>` tag, (3) remove ALL double line breaks from the HTML body — wpautop triggers on `\n\n`. The About page (ID:26) on madamgroovy works because its style is minified on one line. Verified Jun 2026 on madamgroovy.com (Flatsome theme).

**MadamGroovy.com uses Flatsome UX Builder shortcodes, NOT custom HTML/CSS.** The homepage (ID:7) and all good-looking pages use `[ux_banner]`, `[section]`, `[row]`, `[col]`, `[text_box]`, `[featured_box]`, `[button]` shortcodes. Never build custom CSS landing pages for Flatsome sites — use the native shortcode system. Custom CSS looks amateur; Flatsome shortcodes inherit the theme's professional design system automatically. The landing-page-architect skill produces copy+structure, NOT code — always hand off to a Flatsome-aware designer for the visual build. (source: ses_madamgroovy_landing, Jun 2026)

**Landing pages need TWO agents: copy+structure agent, then design agent.** The landing-page-architect skill explicitly says it produces copy and structure, NOT code. Trying to do both in one agent produces terrible CSS. (source: ses_madamgroovy_landing, Jun 2026)

**Design agent delegation prompt template** — spawn via `kimaki send --agent build --channel {ch} --user {uid} --wait`:
```
## Task: Design a landing page for {site} using its native page builder

## Step 1: Read the landing page copy
Read: {path/to/landing-page.md}

## Step 2: Study the existing site's design system
1. Fetch the site's homepage: `curl -s "{site_url}" | head -500` to identify the page builder (Flatsome shortcodes? Elementor JSON? Gutenberg blocks? Custom HTML?)
2. Fetch existing pages via WP REST API: `curl -s -u "{user}:{pass}" "{site_url}/wp-json/wp/v2/pages?per_page=20"` to find good-looking pages
3. Fetch the raw content of the best page: `curl -s -u "{user}:{pass}" "{site_url}/wp-json/wp/v2/pages/{id}?context=edit"` — this shows exactly how the site builds layouts
4. Fetch available media: `curl -s -u "{user}:{pass}" "{site_url}/wp-json/wp/v2/media?per_page=100"`

## Step 3: Build using the site's NATIVE page builder
- If Flatsome: use [ux_banner], [section], [row], [col], [text_box], [button] shortcodes
- If Elementor: build JSON matching the site's existing elementor_data structure
- If Gutenberg: use HTML comments with <!-- wp: --> block syntax
- If custom theme: match its existing class names and patterns
- NEVER write custom CSS/HTML when a native page builder exists — it always looks amateur

## Step 4: Write output and publish
Save to /tmp/{slug}-landing.txt, then publish via WP REST API to the target page ID.

## Step 5: Verify
Fetch the public page and confirm it renders correctly.
```
The critical steps are Step 2 (study before building) and Step 3 (use native builder, not custom code). This pattern works for any WordPress site regardless of theme/builder.

## Preferences

- Quality over speed. Honest over sugarcoated. English default.
- When frustrated: Jairo says "call me dumb" or "getting frustrated" → run compact.
- External actions: ask first. Internal: be bold. Destructive: never without asking.
- Groups: participate when adding value, silent otherwise. One reaction max.
- **Never ask for manual workarounds.** Exhaust automation first.

---

*Last distilled: 2026-05-04 (was 337 lines, 39 sections → now focused)*
