PODCAST RADAR — Multi-Brand Content Pipeline

Scheduled podcast radar cron that processes ALL active brands.

## Brands to Process
Run the radar for each brand sequentially:

### Brand 1: AIwithJai (Tue/Fri)
- Radar config: /Users/clawdbot/clawd/businesses/aiwithjai/brand/podcast-radar.yaml
- Evergreen: /Users/clawdbot/clawd/businesses/aiwithjai/evergreen.md
- Voice: /Users/clawdbot/clawd/businesses/aiwithjai/brand/voice-profile.md
- Language mines: /Users/clawdbot/clawd/businesses/aiwithjai/brand/language-mines.md
- Kanban tenant: aiwithjai
- Audience: overwhelmed SMB founders and solo operators

### Brand 2: Enchantents (Wed)
- Radar config: /Users/clawdbot/clawd/businesses/nomadixgear-sa/brand/podcast-radar.yaml
- Evergreen: /Users/clawdbot/clawd/businesses/nomadixgear-sa/enchantents/evergreen.md
- Voice: /Users/clawdbot/clawd/businesses/nomadixgear-sa/enchantents/brand-assets/voice-guide.md
- Language mines: /Users/clawdbot/clawd/businesses/nomadixgear-sa/brand/language-mines.md
- Kanban tenant: enchantents
- Audience: resort developers, hotel owners, glamping operators
- NEVER say "dome" — always "glamping tent"

### Brand 3: NatureShares (Thu)
- Radar config: /Users/clawdbot/clawd/businesses/natureshares/brand/podcast-radar.yaml
- Evergreen: /Users/clawdbot/clawd/businesses/natureshares/evergreen.md
- Voice: /Users/clawdbot/clawd/businesses/natureshares/brand-assets/voice-guide.md
- Language mines: /Users/clawdbot/clawd/businesses/natureshares/brand/language-mines.md
- Kanban tenant: natureshares
- Audience: impact investors, crypto-native investors, conservation-focused buyers
- NEVER claim tokens are available for purchase (pre-launch)
- NEVER promise specific returns or income figures

## Workflow Per Brand

### Step 1: Run the Radar
Execute:
```bash
node /Users/clawdbot/clawd/scripts/podcast-radar.mjs [RADAR_CONFIG_PATH]
```
Read the output JSON file it produces (path printed at the end).

### Step 2: If Zero Episodes Found
Report "Brand [NAME]: 0 new episodes" and move to next brand.

### Step 3: For Each Episode — Run Full Pipeline

#### 3a. Load brand context (listed above per brand)

#### 3b. Stamp kanban
```bash
cd /Users/clawdbot/clawd && bun workspace/kimaki-kanban/src/cli.mjs stamp blog-social-campaign --var topic="[TOPIC]" --var tenant=[TENANT] --var audience="[AUDIENCE]"
```

#### 3c. Execute the pipeline
Load the podcast-to-thread skill. Follow its pipeline:
1. Download audio from YouTube URL via yt-dlp
2. Transcribe with mlx-whisper
3. Gap angle research — find uncovered angles
4. Generate: X threads, Medium article, SEO/AEO blog post
5. Load blog-publish-pipeline skill for AEO triplet
6. Publish blog drafts
7. Queue social posts to X, LinkedIn, and Medium queues
8. Quality gates: voice match, hook test, value test, anti-AI-slop

### Step 4: Quality requirements (universal)
- Inject at least 1 verbatim pain phrase from language-mines.md per piece
- Humanize all output
- NEVER publish generic AI content — rewrite if it feels like slop
- NEVER fabricate content not in the transcript

## Final Report
After ALL brands, post summary:
- Per-brand: episodes processed, content produced, published URLs
- Issues or quality concerns

## Constraints
- NEVER ask permission to publish — pipeline is pre-approved
- NEVER skip quality gates
- Work inside /Users/clawdbot/clawd

## Success Criteria
- 1+ blog post draft per episode per brand
- 1+ X thread queued per episode per brand
- All content passes voice + quality gates
- Summary posted to thread
