#!/usr/bin/env python3
import json

CONFIG = "/Users/clawdbot/.openclaw/openclaw.json"

# Backup
import shutil
import datetime
shutil.copy(CONFIG, f"{CONFIG}.bak.{datetime.datetime.now().strftime('%Y%m%d-%H%M%S')}")

with open(CONFIG, 'r') as f:
    data = json.load(f)

# Add anthropic-auth provider
if 'providers' not in data.get('models', {}):
    data['models']['providers'] = {}

data['models']['providers']['anthropic-auth'] = {
    "provider": "anthropic",
    "authProfile": "anthropic:default",
    "api": "anthropic-messages",
    "models": [
        {"id": "claude-sonnet-4-6", "name": "claude-sonnet-4-6"}
    ]
}

# Update chief-of-staff to use anthropic-auth
for agent in data.get('agents', []):
    if agent.get('id') == 'chief-of-staff':
        agent['model']['primary'] = 'anthropic-auth/claude-sonnet-4-6'
        print(f"Updated chief-of-staff model to: {agent['model']['primary']}")
        print(f"Fallbacks: {agent['model'].get('fallbacks', [])}")

with open(CONFIG, 'w') as f:
    json.dump(data, f, indent=2)

print("Config updated successfully")
