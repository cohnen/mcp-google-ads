#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

// Load environment variables from newsletter project
config({ path: '/Users/Shared/clawd/newsletter/.env' });

// Twitter API v2 client using OAuth 1.0a User Context
const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
});

async function postFormattedTweet() {
  try {
    console.log('📤 Posting formatted Grok crypto tweet...');
    
    const tweetText = `🚀 someone just tricked Grok into sending $200K in crypto using morse code.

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

#AIAgents #CryptoSecurity #PromptInjection #Grok`;
    
    const tweet = await client.v2.tweet(tweetText);
    
    console.log('✅ Tweet posted successfully!');
    console.log('🔗 Tweet ID:', tweet.data.id);
    
    return tweet.data.id;
    
  } catch (error) {
    console.error('❌ Error posting tweet:', error.message);
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  postFormattedTweet().catch(console.error);
}

export { postFormattedTweet };