# Madam Groovy Setup Guide
*Step-by-step instructions for deploying Harmony71 / Madam Groovy*

---

## Prerequisites
- OpenClaw installed on VPS or local machine
- OpenCodeZen account (FREE tier with Big Pickle)
- WhatsApp Business number (spare SIM)
- ChatGPT data export (conversations.json + memory.json)

## Phase 1: Account Setup

### 1.1 OpenCodeZen (Big Pickle — FREE)
1. Go to: https://opencode.ai/auth
2. Sign up (email + password)
3. Navigate to API Keys section
4. Create new API key
5. Copy API key

**Cost:** FREE (Big Pickle tier)

### 1.2 WhatsApp Business Number
1. Insert spare SIM into phone
2. Install WhatsApp Business
3. Register number with WhatsApp
4. Link number to OpenClaw:
 - Open OpenClaw Gateway dashboard
 - Go to Channels → WhatsApp
 - Scan QR code from phone
5. Verify number is active

**Cost:** FREE (spare SIM)

### 1.3 ChatGPT Data Export
1. Log in to ChatGPT
2. Go to Settings → Data Controls
3. Select "Export account data"
4. Request export (may take 24-48 hours)
5. Download conversations.json and memory.json
6. Copy to `/workspace/madamgroovy/chatgpt-export/`

**Cost:** FREE

## Phase 2: Server Provisioning

### 2.1 Choose Server Option
| **Hetzner CPX21** | €3.79/mo ($4.12/mo) | Cheapest, OpenClaw #1 choice, EU GDPR | DIY setup, no monitoring | Testing/production |
| **DockClaw** | $19.99/mo (BYOK) | Managed, 60s deploy, AES-256 encryption, Shelby AI support | 5-10x more expensive | Stability priority |

### 2.2 Provision Hetzner CPX21 (Recommended)
1. Go to: https://www.hetzner.com/cloud
2. Create account (if needed)
3. Create new server:
 - Location: nbg1 (Nuremberg, Germany) or hil (Helsinki, Finland)
 - Image: Ubuntu 22.04 LTS
 - Type: CPX21 (2 vCPU, 2 GB RAM)
 - Cost: ~€3.79/mo
4. SSH into server: `ssh root@<server-ip>`
5. Install dependencies:
 ```bash
 # Update system
 apt update && apt upgrade -y

 # Install Node.js
 curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
 apt install -y nodejs

 # Install OpenClaw
 npm install -g openclaw
 ```

### 2.3 Alternative: DockClaw (Managed)
1. Go to: https://dockclaw.com
2. Sign up for 7-day free trial
3. Deploy OpenClaw:
 - Select plan: Starter ($19.99/mo, BYOK)
 - Paste Big Pickle API key
 - Upload workspace files
 - Click Deploy

**Deploy time:** ~60 seconds

## Phase 3: OpenClaw Configuration

### 3.1 Initialize Workspace
1. SSH into server (Hetzner) or use DockClaw dashboard
2. Create workspace directory:
 mkdir -p ~/madamgroovy
 cd ~/madamgroovy

3. Copy workspace files:
 # From local machine
 rsync -avz /Users/clawdbot/clawd/workspace/madamgroovy/ root@<server-ip>:~/madamgroovy/

# Install OpenClaw daemon
npx openclaw install-daemon

# Start daemon
systemctl start openclaw-gateway

# Enable auto-start on boot
systemctl enable openclaw-gateway

# Check status
openclaw gateway status

### 3.3 Configure WhatsApp Channel
Using OpenClaw CLI:

# Add WhatsApp channel
openclaw channel add whatsapp \
 --name "MadamGroovy" \
 --session-target "isolated"

# Create agent
openclaw agent create \
 --id "madamgroovy" \
 --workspace ~/madamgroovy \
 --model "opencodezen/big-pickle" \
 --prompt "$(cat SOUL.md)"

# Add WhatsApp binding
openclaw binding add \
 --agent-id "madamgroovy" \
 --channel "whatsapp" \
 --match '{"peer": {"kind": "group", "id": "<YOUR-GROUP-ID>"}}'

## Phase 4: Data Import

### 4.1 Enrich SOUL.md with ChatGPT Export
1. Copy ChatGPT export files to workspace:
 cp chatgpt-export/conversations.json ~/madamgroovy/
 cp chatgpt-export/memory.json ~/madamgroovy/

2. Parse and enrich (manual step):
 - Read conversations.json for key interaction patterns
 - Extract harmony71's voice/style from conversations
 - Update SOUL.md with:
 - Common phrases she uses
 - Tone preferences
 - Knowledge gaps to fill
 - Relationship guidance patterns

### 4.2 Verify Agent Personality
Test agent with:
"Tell me about yourself and what you help with"

Expected response:
- Name: Harmony71 / Madam Groovy
- Purpose: Psychic relationship guidance, soul healing
- Tone: Compassionate, wise, warm
- Offerings: First 3 minutes free, session bundles ($33-$99)

## Phase 5: Testing

### 5.1 WhatsApp Group Test
1. Send test message to Madam Groovy's WhatsApp group
2. Verify agent responds
3. Check response quality:
 - Tone is correct?
 - Responds as Harmony71?
 - Offers free 3-min trial?

### 5.2 Payment Links Test
1. Ask agent: "How can I book a paid session?"
2. Verify response includes:
 - Session bundle prices ($33, $55, $99)
 - Payment method options
 - Call-to-action (CTA)

### 5.3 Memory Test
1. Have conversation about a specific concern
2. Send new message later
3. Verify agent remembers:
 - Previous concern?
 - Context carried over?

## Phase 6: Launch

### 6.1 Surprise Reveal
1. Create announcement message:
 "I'm Harmony71, your psychic relationship guide.

 First 3 minutes FREE — book your session now.

 Ready to transform your love life?

2. Post to WhatsApp group
3. Monitor responses
4. Track first paid sessions

### 6.2 Monitoring
Check daily:
- Gateway status: `openclaw gateway status`
- WhatsApp connection: Verify messages routing
- Agent health: Review logs for errors

## Troubleshooting

### WhatsApp not connecting
- Verify phone has internet
- Check OpenClaw daemon: `systemctl status openclaw-gateway`
- Re-scan QR code: `openclaw channel add whatsapp`

### Agent not responding
- Check logs: `openclaw gateway logs`
- Verify Big Pickle API key is valid
- Restart agent: `openclaw agent restart madamgroovy`

### Memory not persisting
- Check QMD status: `openclaw qmd status`
- Force reindex: `openclaw qmd embed`

# Restart gateway
systemctl restart openclaw-gateway

# View logs
openclaw gateway logs

# Check cron jobs
openclaw cron list

# Add binding
openclaw binding add --agent-id <agent> --channel <channel>

# Test agent
openclaw agent turn madamgroovy "test message"

## Support
- OpenClaw docs: https://docs.openclaw.ai, OpenClaw Discord: https://discord.com/invite/clawd, DockClaw support: https://dockclaw.com/docs

*Prepared by Clawd (Chief of Staff) — 2026-03-01*
*Last updated: 2026-03-01 14:55 CST*