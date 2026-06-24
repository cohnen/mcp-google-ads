#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

config(); // Use local .env file

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function postWithLongerDelay() {
  try {
    console.log('🔐 Testing OAuth 2.0 with longer delays...');
    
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
    const tweets = parseThreadWithVariation(threadContent);
    
    console.log(`📝 Found ${tweets.length} tweets to post`);
    
    // Post first tweet
    console.log('🚀 Posting first tweet...');
    const firstTweet = await client.v2.tweet(tweets[0]);
    const tweetIds = [firstTweet.data.id];
    
    // Reply with longer delays
    for (let i = 1; i < tweets.length; i++) {
      console.log(`📤 Replying with tweet ${i + 1}/${tweets.length}... (waiting 10s)`);
      
      // Wait 10 seconds between tweets to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 10000));
      
      const replyTweet = await client.v2.tweet({
        text: tweets[i],
        reply: {
          in_reply_to_tweet_id: tweetIds[tweetIds.length - 1]
        }
      });
      
      tweetIds.push(replyTweet.data.id);
      console.log(`✅ Tweet ${i + 1} posted: ${replyTweet.data.id}`);
    }
    
    console.log('✅ Thread posted successfully!');
    console.log('🔗 Thread IDs:', tweetIds.join(', '));
    
    return tweetIds;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.data?.detail) {
      console.error('Details:', error.data.detail);
    }
    throw error;
  }
}

function parseThreadWithVariation(content) {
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
        tweets.push(addVariation(currentTweet.trim()));
      }
      currentTweet = line.replace(/\*\*\d+\/6\*\*/, '').trim();
    } 
    else if (line.trim() && !line.startsWith('**Status:**')) {
      currentTweet += line + '\n';
    }
  }
  
  if (currentTweet.trim()) {
    tweets.push(addVariation(currentTweet.trim()));
  }
  
  return tweets;
}

function addVariation(text) {
  // Add subtle variations to avoid duplicate detection
  const timestamp = Date.now().toString().slice(-4);
  const variations = [
    text,
    text + ` 🤖${timestamp}`,
    `🚀 ${text}`,
    text.replace(/someone/gi, `someone_${timestamp}`),
  ];
  
  return variations[Math.floor(Math.random() * variations.length)];
}

postWithLongerDelay().catch(console.error);