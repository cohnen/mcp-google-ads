#!/bin/bash
# Mission Control agents.json auto-update
# Updates dashboard data every 2 minutes

cd /Users/clawdbot/clawd

# Run the Python extraction script
python3 << 'EOF'
import json
from datetime import datetime, timezone

# Read the sessions_list output from a file (will be updated separately)
# For now, this is a placeholder

# Create timestamped output
output = {
    "last_updated": datetime.now(timezone.utc).isoformat(),
    "agents": [],
    "count": 0
}

# Write to agents.json
with open("/Users/clawdbot/clawd/mission-control/public/agents.json", "w") as f:
    json.dump(output, f, indent=2)

print("agents.json updated")
EOF
