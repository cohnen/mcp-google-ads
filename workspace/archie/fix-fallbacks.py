#!/usr/bin/env python3
import json
import shutil
import datetime

CONFIG = "/Users/clawdbot/.openclaw/openclaw.json"

# Backup
shutil.copy(CONFIG, f"{CONFIG}.bak.{datetime.datetime.now().strftime('%Y%m%d-%H%M%S')}")

with open(CONFIG, 'r') as f:
    data = json.load(f)

# Update chief-of-staff
agents = data.get('agents', {}).get('list', [])
for agent in agents:
    if agent.get('id') == 'chief-of-staff':
        # Ensure primary uses auth
        agent['model']['primary'] = 'anthropic-auth/claude-sonnet-4-6'
        # Set fallbacks: Gemini first (note: there's no "Gemini 3 Pro" in config)
        agent['model']['fallbacks'] = [
            'google/gemini-2.5-flash',  # Latest available Gemini
            'opencodezen/big-pickle',
            'opencodezen/glm-5-free',
            'nvidia/moonshotai/kimi-k2.5',
            'zai/glm-4.7'
        ]
        print(f"Primary: {agent['model']['primary']}")
        print(f"Fallbacks: {agent['model']['fallbacks']}")

with open(CONFIG, 'w') as f:
    json.dump(data, f, indent=2)

print("\nUpdated. Restarting gateway...")
