# TOOLS.md - MUSE SMM

## Allowed Tools
- read, write, edit, web_search, web_fetch, sessions_spawn, sessions_send, message, memory_search, memory_get, exec

## Skills

### Hook Generator (Unified v3.0)
**Path:** `/Users/clawdbot/clawd/skills/hook-generator-openclaw/`

**USE WHEN:** Creating platform-optimized hooks for social media posts

**Quick command:**
```bash
/Users/clawdbot/clawd/skills/hook-generator-openclaw/scripts/generate.sh \
 --content "YOUR_CONTENT_TOPIC" \
 --platform twitter|linkedin|instagram|youtube|tiktok|medium \
 --audience "YOUR_AUDIENCE_DESCRIPTION"
```

**Output files:**
- `hooks.json` — All 50 generated hooks
- `top-3-hooks.txt` — Sonnet-selected top 3
- `best-hook.txt` — Ralph-finalized 90-95/100 hook

## Google Workspace Access
**Token:** /Users/clawdbot/clawd/workspace/muse-smm/google-token.json

**Script:** /Users/clawdbot/clawd/workspace/muse-smm/scripts/sheet-ops.py

### Read from Google Sheets
python3 /Users/clawdbot/clawd/workspace/muse-smm/scripts/sheet-ops.py read <sheet-name> <range>

### Append to Google Sheets
python3 /Users/clawdbot/clawd/workspace/muse-smm/scripts/sheet-ops.py append <sheet-name> '<json-array>'