#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

config({ path: '/Users/Shared/clawd/newsletter/.env' });

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function debugAndPost() {
  try {
    console.log('🔍 Debugging Twitter API issues...');
    
    // Read thread content first
    const threadContent = fs.readFileSync(THREAD_FILE, 'utf8');
    console.log('📝 Thread content length:', threadContent.length);
    
    // Try to authenticate
    const client = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
    });
    
    console.log('🔐 Testing authentication...');
    const me = await client.v2.me();
    console.log('✅ Authenticated as:', me.data.username);
    
    // Try a very simple tweet
    console.log('🐦 Testing simple tweet...');
    const testTweet = await client.v2.tweet('Testing API - ignore this');
    console.log('✅ Simple tweet created:', testTweet.data.id);
    
    // Delete it
    await client.v2.deleteTweet(testTweet.data.id);
    console.log('✅ Test tweet deleted');
    
    // Now try the actual thread
    console.log('🧵 Posting actual thread...');
    const tweet = await client.v2.tweet('someone just tricked Grok into sending $200,000 in crypto using morse code. no hacked keys. no exploited contracts. just dots and dashes. #AIAgents #CryptoSecurity');
    console.log('✅ First tweet posted:', tweet.data.id);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Status code:', error.code);
    console.error('Headers:', error.headers);
  }
}

debugAndPost();