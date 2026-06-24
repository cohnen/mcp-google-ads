---
name: docs
description: Fetch OpenClaw documentation on demand
metadata:
 {
 "openclaw": { "requires": { "bins": ["curl", "grep"] } },
 }

# Docs Fetcher Skill
Fetch OpenClaw documentation from the live index.

## Usage
```bash

# List available docs (searches live index)
./docs.sh

# Search for docs containing a term
./docs.sh config
./docs.sh whatsapp
./docs.sh discord
./docs.sh models

# Fetch full index
curl -s https://docs.openclaw.ai/llms.txt
```

## Quick Links
- Full docs: https://docs.openclaw.ai/
- Live index: https://docs.openclaw.ai/llms.txt

The script fetches the live index from llms.txt so it's always up to date.