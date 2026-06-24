# Google Workspace Tools for All Agents
Shared Google Workspace access for all agents.

## Files in Each Agent Workspace
- `google-token.json` — OAuth token for clawvershipps@gmail.com
- `scripts/sheet-ops.py` — Python script for Google Sheets operations

## Usage

### Read from Google Sheet
```bash
python3 /Users/clawdbot/clawd/workspace/<agent>/scripts/sheet-ops.py read <sheet-name> <range>
```

Example:
python3 /Users/clawdbot/clawd/workspace/aiwithjai-ceo/scripts/sheet-ops.py read "Sheet1" A1:Z50

### Append to Google Sheet
python3 /Users/clawdbot/clawd/workspace/<agent>/scripts/sheet-ops.py append <sheet-name> '<json-array>'

python3 /Users/clawdbot/clawd/workspace/aiwithjai-ceo/scripts/sheet-ops.py append "Sheet1" '["data1", "data2", "data3"]'

## Scopes
Token has access to:
- Google Sheets (read/write)
- Can be extended to Drive, Docs, etc.

## Token Location
`/Users/clawdbot/clawd/workspace/<agent-name>/google-token.json`