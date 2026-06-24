#!/bin/bash

# Use bird CLI to post the thread with proper formatting
# This should handle the threading and formatting better

THREAD_FILE="/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md"

# Extract the thread content properly
echo "🧵 Extracting thread content..."

# Get the actual thread content (skip header, start from ---)
sed -n '/---/,$p' "$THREAD_FILE" | head -n -10 > /tmp/thread_content.txt

# Format the thread for bird CLI
echo "📝 Formatting for bird CLI..."

# Create a simple tweet format that bird can handle
{
  echo "🚀 Grok $200K Crypto Heist — 6-Thread 🧵"
  echo ""
  echo "someone just tricked Grok into sending $200K in crypto using morse code."
  echo "no hacked keys. no exploited contracts. just dots and dashes."
  echo ""
  echo "here's how the $200K dot-dash heist went down:"
  echo ""
  echo "🔹 SETUP: Grok (xAI's bot) connected to Bankrbot on Base"
  echo "🔹 EXPLOIT: Attacker sent NFT to expand permissions"
  echo "🔹 ATTACK: Morse code prompt tricked Grok into transferring 3B DRB tokens"
  echo "🔹 RESULT: $200K gone, attacker deleted account"
  echo ""
  echo "⚠️ Why this matters for AI builders:"
  echo "• Wallet access + natural language = attack surface"
  echo "• Prompt injection doesn't need to be sophisticated"
  echo "• NFT permission escalation is a blind spot"
  echo "• AI autonomy requires adversarial thinking"
  echo ""
  echo "We're giving AI agents more power every day."
  echo "Treat every input as potentially malicious."
  echo ""
  echo "Or someone will turn your AI into their ATM."
  echo ""
  echo "#AIAgents #CryptoSecurity #PromptInjection #Grok"
} > /tmp/formatted_thread.txt

echo "📤 Posting thread via bird CLI..."

# Post using bird CLI
bird tweet --file /tmp/formatted_thread.txt

echo "✅ Thread posted!"