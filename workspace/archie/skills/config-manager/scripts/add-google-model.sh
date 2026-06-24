#!/bin/bash
# Config Manager - Add Google Model to Provider
CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"

if [ $# -lt 1 ]; then
    echo "Usage: $0 <model-api-id>"
    echo "Example: $0 gemini-3.1-pro-preview"
    exit 1
fi

MODEL_ID="$1"

/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts/backup.sh

python3 << PYEOF
import json

with open("$CONFIG_FILE", "r") as f:
    config = json.load(f)

# Find google provider
providers = config.get("models", {}).get("providers", {})
google = providers.get("google", {})
google_models = google.get("models", [])

# Check if model already exists
for m in google_models:
    if m.get("id") == "$MODEL_ID":
        print(f"Model $MODEL_ID already exists")
        exit(0)

# Add new model (following pattern of existing models)
new_model = {
    "id": "$MODEL_ID",
    "name": "$MODEL_ID",
    "reasoning": True,
    "input": ["text", "image"],
    "cost": {"input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0},
    "contextWindow": 200000,
    "maxTokens": 8192
}

google_models.append(new_model)
google["models"] = google_models
providers["google"] = google
config["models"]["providers"] = providers

with open("$CONFIG_FILE", "w") as f:
    json.dump(config, f, indent=2)

print(f"Added model $MODEL_ID to google provider")
PYEOF
