# Bigin CRM - SOP

## Overview
Two ways to interact with Zoho Bigin:
1. **mcporter** - MCP wrapper (read-only working, create/update broken)
2. **curl** - Direct API calls (FULLY WORKING - use this for create/update)

## Method 1: mcporter (READ-ONLY)

### Setup
Config: `/Users/Shared/nomadixgear/tools/config/mcporter.json`
URL: `https://ClaudeCodeNomadixgear-897673316.zohomcp.com/mcp/message?key=d92ef20b1697a5b1b5c367bb6d011de8`

### Search contacts
```bash
npx -y mcporter --config /Users/Shared/nomadixgear/tools/config/mcporter.json call 'zoho-bigin.Bigin_searchRecords(path_variables:{module_api_name:"Contacts"},query_params:{word:"searchterm"})'
```

### List contacts
```bash
npx -y mcporter --config /Users/Shared/nomadixgear/tools/config/mcporter.json call 'zoho-bigin.Bigin_getRecords(path_variables:{module_api_name:"Contacts"},query_params:{fields:"First_Name,Last_Name,Email,Phone,Account_Name"})'
```

## Method 2: curl (FULLY WORKING - USE THIS)

### Get token
```bash
TOKEN=$(cat /Users/Shared/nomadixgear/tokens.json | grep accessToken | cut -d'"' -f4)
```

### Create contact
```bash
TOKEN=$(cat /Users/Shared/nomadixgear/tokens.json | grep accessToken | cut -d'"' -f4)
curl -s -X POST -H "Authorization: Zoho-oauthtoken $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"data":[{"First_Name":"FirstName","Last_Name":"LastName","Email":"email@example.com","Phone":"1234567890","Account_Name":"Company Name"}]}' \
  "https://www.zohoapis.com/bigin/v1/Contacts"
```

### Add note to contact
```bash
TOKEN=$(cat /Users/Shared/nomadixgear/tokens.json | grep accessToken | cut -d'"' -f4)
curl -s -X POST -H "Authorization: Zoho-oauthtoken $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"data":[{"Note_Title":"Note Title","Note_Content":"Note content here","Parent_Id":"CONTACT_ID_HERE","$se_module":"Contacts"}]}' \
  "https://www.zohoapis.com/bigin/v1/Notes"
```

### Search contacts
```bash
TOKEN=$(cat /Users/Shared/nomadixgear/tokens.json | grep accessToken | cut -d'"' -f4)
curl -s -H "Authorization: Zoho-oauthtoken $TOKEN" \
  "https://www.zohoapis.com/bigin/v1/Contacts/search?word=searchterm"
```

### Get contacts
```bash
TOKEN=$(cat /Users/Shared/nomadixgear/tokens.json | grep accessToken | cut -d'"' -f4)
curl -s -H "Authorization: Zoho-oauthtoken $TOKEN" \
  "https://www.zohoapis.com/bigin/v1/Contacts?per_page=10"
```

## Token Refresh
If token expires:
```bash
cd /Users/Shared/nomadixgear && node -e "const bigin = require('./src/bigin'); bigin.auth.refreshAccessToken().then(t => console.log('Refreshed')).catch(e => console.error(e.message))"
```

## API Endpoints
- Base: `https://www.zohoapis.com/bigin/v1`
- Contacts: `/Contacts`
- Notes: `/Notes`
- Deals: `/Deals`

## Common Field Names
- Account_Name (lookup to Accounts)
- First_Name, Last_Name, Email, Phone
- Note_Title, Note_Content, Parent_Id, $se_module (for Notes)
