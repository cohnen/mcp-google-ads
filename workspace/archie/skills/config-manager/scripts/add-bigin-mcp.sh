#!/bin/bash
# Add Bigin MCP skill to nomadixgear-project agent

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"

# Add Bigin MCP to global skills.entries and to nomadixgear-project agent
jq '
  # Add Bigin MCP to global skills.entries
  .skills.entries."zoho-bigin-mcp" = {
    "enabled": true,
    "url": "http://localhost:3001/sse",
    "env": {
      "ZOHO_BIGIN_ORG_ID": "2738724"
    }
  }
  |
  # Add skills array to nomadixgear-project agent with Bigin MCP tools
  (.agents.list[] | select(.id == "nomadixgear-project")) |= . + {
    "skills": {
      "zoho-bigin-mcp": {
        "tools": [
          "zoho_bigin_get_pipelines",
          "zoho_bigin_get_deals",
          "zoho_bigin_create_deal",
          "zoho_bigin_update_deal",
          "zoho_bigin_get_contacts",
          "zoho_bigin_get_stages"
        ]
      }
    }
  }
' "$CONFIG_FILE" > /tmp/openclaw.json.tmp && mv /tmp/openclaw.json.tmp "$CONFIG_FILE"

echo "Bigin MCP configured for nomadixgear-project"
echo "Org ID: 2738724"
echo "Tools enabled: get_pipelines, get_deals, create_deal, update_deal, get_contacts, get_stages"
