# TOOLS.md - AIwithJai CEO

## Allowed Tools
- read, write, edit, web_search, web_fetch, sessions_spawn, sessions_send, message (Discord, WhatsApp), memory_search, memory_get, exec

## Google Workspace Access
**Token:** `/Users/clawdbot/clawd/workspace/aiwithjai-ceo/google-token.json`

**Script:** `/Users/clawdbot/clawd/workspace/aiwithjai-ceo/scripts/sheet-ops.py`

### Read from Google Sheets
```bash
python3 /Users/clawdbot/clawd/workspace/aiwithjai-ceo/scripts/sheet-ops.py read <sheet-name> <range>
```

### Append to Google Sheets
python3 /Users/clawdbot/clawd/workspace/aiwithjai-ceo/scripts/sheet-ops.py append <sheet-name> '<json-array>'

# Read first 50 rows
python3 scripts/sheet-ops.py read "Content Ideas" A1:Z50

# Append new row
python3 scripts/sheet-ops.py append "Content Ideas" '["2026-02-23", "Ideas", "Topic", "Notes"]'