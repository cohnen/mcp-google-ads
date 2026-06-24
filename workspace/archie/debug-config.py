#!/usr/bin/env python3
import json

CONFIG = "/Users/clawdbot/.openclaw/openclaw.json"

with open(CONFIG, 'r') as f:
    data = json.load(f)

print("Keys at root:", list(data.keys()))
print("\nAgents structure:")
print(type(data.get('agents')))
if isinstance(data.get('agents'), list):
    print(f"Agents is a list with {len(data['agents'])} items")
    for i, agent in enumerate(data['agents'][:3]):
        print(f"  Agent {i}: {type(agent)}")
        if isinstance(agent, dict):
            print(f"    id: {agent.get('id')}")
elif isinstance(data.get('agents'), dict):
    print(f"Agents is a dict with keys: {list(data['agents'].keys())[:5]}")
else:
    print(f"Agents: {data.get('agents')}")
