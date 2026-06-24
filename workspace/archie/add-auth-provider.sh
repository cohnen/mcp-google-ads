#!/bin/bash
# Add anthropic-auth provider to openclaw.json

CONFIG="/Users/clawdbot/.openclaw/openclaw.json"

# Create backup
cp "$CONFIG" "$CONFIG.bak.$(date +%Y%m%d-%H%M%S)"

# Use jq to add the anthropic-auth provider after the anthropic provider
jq '.models.providers + {
  "anthropic-auth": {
    "provider": "anthropic",
    "authProfile": "anthropic:default",
    "api": "anthropic-messages",
    "models": [
      { "id": "claude-sonnet-4-6", "name": "claude-sonnet-4-6" }
    ]
  }
}' "$CONFIG" > "$CONFIG.tmp" && mv "$CONFIG.tmp" "$CONFIG"

echo "Added anthropic-auth provider"
