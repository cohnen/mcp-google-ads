---
id: correction-1775605484-19f94899
category: correction
confidence: 0.7
tags: ['BIGIN-MCP-SOP']
lifecycle: active
created: 2026-04-07T23:44:44.283154+00:00
last_accessed: 2026-04-07T23:44:44.283154+00:00
access_count: 0
---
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
