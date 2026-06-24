#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

config(); // Use local .env file

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function testIndividualTweets() {
  try {
    console.log('🔐 Testing individual tweets to find the blocker...');
    
    const accessToken = process.env.X_ACCESS_TOKEN?.trim();
    
    if (!accessToken) {
      throw new Error('OAuth 2.0 access token not found in .env');
    }
    
    const client = new TwitterApi(accessToken);
    
    console.log('🔍 Checking authentication...');
    const me = await client.v2.me();
    console.log('✅ Authenticated as:', me.data.username);
    
    // Parse thread
    const threadContent = fs.readFileSync(THREAD_FILE, 'utf8');
    const tweets = parseThread(threadContent);
    
    console.log(`📝 Found ${tweets.length} tweets to test`);
    
    // Test each tweet individually with long delays
    for (let i = 0; i < tweets.length; i++) {
      console.log(`🧪 Testing tweet ${i + 1}/${tweets.length}: "${tweets[i].substring(0, 50)}..."`);
      
      try {
        const testTweet = await client.v2.tweet(`Test ${i + 1}: ${tweets[i]}`);
        console.log(`✅ Tweet ${i + 1} posted: ${testTweet.data.id}`);
        
        // Delete the test tweet
        await client.v2.deleteTweet(testTweet.data.id);
        console.log(`🗑️ Test tweet deleted`);
        
        // Wait 15 seconds between tests
        await new Promise(resolve => setTimeout(resolve, 15000));
        
      } catch (error) {
        console.error(`❌ Tweet ${i + 1} failed:`, error.message);
        console.error('This tweet content might be the issue:', JSON.stringify(tweets[i]));
        throw error;
      }
    }
    
    console.log('✅ All tweets tested successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  }
}

function parseThread(content) {
  const lines = content.split('\n');
  const tweets = [];
  let currentTweet = '';
  let inThread = false;
  
  for (const line of lines) {
    if (line.startsWith('---')) {
      inThread = true;
      continue;
    }
    
    if (!inThread) continue;
    
    if (line.startsWith('**Suggested post time:**')) {
      break;
    }
    
    if (line.startsWith('**') && line.includes('/6')) {
      if (currentTweet.trim()) {
        tweets.push(currentTweet.trim());
      }
      currentTweet = line.replace(/\*\*\d+\/6\*\*/, '').trim();
    } 
    else if (line.trim() && !line.startsWith('**Status:**')) {
      currentTweet += line + '\n';
    }
  }
  
  if (currentTweet.trim()) {
    tweets.push(currentTweet.trim());
  }
  
  return tweets.map(tweet => 
    tweet.replace(/^[\s\n]+|[\s\n]+$/g, '')
         .replace(/\n+/g, ' ')
         .trim()
  );
}

testIndividualTweets().catch(console.error);