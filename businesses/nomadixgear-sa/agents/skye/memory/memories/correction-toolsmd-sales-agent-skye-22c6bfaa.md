---
id: correction-1775605484-22c6bfaa
category: correction
confidence: 0.7
tags: ['TOOLS']
lifecycle: active
created: 2026-04-07T23:44:44.285974+00:00
last_accessed: 2026-04-07T23:44:44.285974+00:00
access_count: 0
---
# TOOLS.md — Sales Agent (Skye)

## Zoho Bigin CRM Access

### ⚠️ CRITICAL: Use curl for create/update (mcporter broken)

**mcporter has a bug with nested JSON** - use curl directly for any writes:
- **Token:** `/Users/Shared/nomadixgear/tokens.json`
- **API:** `https://www.zohoapis.com/bigin/v1`

```bash

# Get token
TOKEN=$(cat /Users/Shared/nomadixgear/tokens.json | grep accessToken | cut -d'"' -f4)

# Create contact
curl -s -X POST -H "Authorization: Zoho-oauthtoken $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"data":[{"First_Name":"Name","Last_Name":"Last","Email":"email@co","Phone":"123","Account_Name":"Company"}]}' \
  "https://www.zohoapis.com/bigin/v1/Contacts"
```

Full SOP: `
