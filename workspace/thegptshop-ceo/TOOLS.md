# TOOLS.md - THEGPTSHOP CEO

## Allowed Tools
- read, write, edit, web_search, web_fetch, sessions_spawn, sessions_send, message, memory_search, memory_get, exec

## Google Workspace Access
**Token:** /Users/clawdbot/clawd/workspace/thegptshop-ceo/google-token.json

**Script:** /Users/clawdbot/clawd/workspace/thegptshop-ceo/scripts/sheet-ops.py

### Read from Google Sheets
```bash
python3 /Users/clawdbot/clawd/workspace/thegptshop-ceo/scripts/sheet-ops.py read <sheet-name> <range>
```

### Append to Google Sheets
python3 /Users/clawdbot/clawd/workspace/thegptshop-ceo/scripts/sheet-ops.py append <sheet-name> '<json-array>'