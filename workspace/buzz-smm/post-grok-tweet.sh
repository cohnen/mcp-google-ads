#!/bin/bash

# Use bird CLI to post the thread with proper formatting
THREAD_FILE="/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md"

echo "🧵 Extracting thread content..."

# Extract thread content properly
sed -n '/---/,/**Suggested post time/p' "$THREAD_FILE" | grep -v '^---' | grep -v '^**Suggested post time' > /tmp/thread_tweets.txt

echo "📝 Found $(wc -l < /tmp/thread_tweets.txt) lines of thread content"

# Format a single tweet with the key info
cat > /tmp/single_tweet.txt << 'EOF'
🚀 someone just tricked Grok into sending $200K in crypto using morse code.

no hacked keys. no exploited contracts. just dots and dashes.

here's how the $200K dot-dash heist went down:

🔹 SETUP: Grok (xAI's bot) connected to Bankrbot on Base
🔹 EXPLOIT: Attacker sent NFT to expand permissions  
🔹 ATTACK: Morse code prompt tricked Grok into transferring 3B DRB tokens
🔹 RESULT: $200K gone, attacker deleted account

⚠️ Why this matters for AI builders:
• Wallet access + natural language = attack surface
• Prompt injection doesn't need to be sophisticated  
• NFT permission escalation is a blind spot
• AI autonomy requires adversarial thinking

We're giving AI agents more power every day.
Treat every input as potentially malicious.

Or someone will turn your AI into their ATM.

#AIAgents #CryptoSecurity #PromptInjection #Grok
EOF

echo "📤 Posting tweet via bird CLI..."
bird tweet /tmp/single_tweet.txt

echo "✅ Tweet posted!"