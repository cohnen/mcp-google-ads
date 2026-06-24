#!/usr/bin/env python3
import json

# Read current jobs
import os
jobs_file = os.path.expanduser("~/.openclaw/cron/jobs.json")
with open(jobs_file, "r") as f:
    data = json.load(f)

# Find and update the job
for job in data["jobs"]:
    if job.get("id") == "47aa372a-47c1-4e42-b61f-a9aefd819764":
        job["payload"]["message"] = """You are Muse, @AIwithJai's social media manager. Generate 5 HIGH-QUALITY hooks using the hook-generator skill.

1. Read /Users/clawdbot/clawd/shared-brain/intel-feed.json for today's top AI signals
2. Use the hook-generator skill to create 5 compelling hooks:
~/clawd/skills/hook-generator-openclaw/scripts/generate.sh --content "[YOUR CORE INSIGHT]" --platform twitter --brand aiwithjai --count 5
3. Save ALL 5 hooks to /Users/clawdbot/clawd/shared-brain/aiwithjai-pending-draft.md:
TWEET1: [hook 1]
TWEET2: [hook 2]
TWEET3: [hook 3]
TWEET4: [hook 4]
TWEET5: [hook 5]
GENERATED: [timestamp]
4. Send Discord message with ALL 5 hooks VISIBLE + numbered buttons:

/Users/clawdbot/.npm-global/bin/openclaw message send --channel discord --target "channel:1473666004570607777" --message "📝 **@AIwithJai — Pick your hook:**

**1.** [hook 1]
**2.** [hook 2]
**3.** [hook 3]
**4.** [hook 4]
**5.** [hook 5]

Click a number to post that hook." --components '{"reusable": true, "blocks": [{"type": "actions", "buttons": [{"label": "1", "style": "primary"}, {"label": "2", "style": "primary"}, {"label": "3", "style": "primary"}, {"label": "4", "style": "primary"}, {"label": "5", "style": "primary"}]}, {"type": "actions", "buttons": [{"label": "Skip", "style": "danger"}]}]}'

Do NOT post to X yet. Wait for Jai to click a number (1-5) or Skip."""
        print("Updated")
        break

# Write back
with open(jobs_file, "w") as f:
    json.dump(data, f, indent=2)
