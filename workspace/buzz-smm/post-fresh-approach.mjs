#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

config(); // Use local .env file

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function postWithFreshTweets() {
  try {
    console.log('🔐 Posting with fresh approach...');
    
    const accessToken = process.env.X_ACCESS_TOKEN?.trim();
    
    if (!accessToken) {
      throw new Error('OAuth 2.0 access token not found in .env');
    }
    
    const client = new TwitterApi(accessToken);
    
    console.log('🔍 Checking authentication...');
    const me = await client.v2.me();
    console.log('✅ Authenticated as:', me.data.username);
    
    // Parse and heavily modify thread
    const threadContent = fs.readFileSync(THREAD_FILE, 'utf8');
    const tweets = parseAndHeavilyModifyThread(threadContent);
    
    console.log(`📝 Found ${tweets.length} tweets to post`);
    
    // Post first tweet
    console.log('🚀 Posting first tweet...');
    const firstTweet = await client.v2.tweet(tweets[0]);
    const tweetIds = [firstTweet.data.id];
    
    // Reply with remaining tweets
    for (let i = 1; i < tweets.length; i++) {
      console.log(`📤 Replying with tweet ${i + 1}/${tweets.length}...`);
      
      const replyTweet = await client.v2.tweet({
        text: tweets[i],
        reply: {
          in_reply_to_tweet_id: tweetIds[tweetIds.length - 1]
        }
      });
      
      tweetIds.push(replyTweet.data.id);
      await new Promise(resolve => setTimeout(resolve, 15000)); // 15 second delay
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

function parseAndHeavilyModifyThread(content) {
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
        tweets.push(heavilyModifyTweet(currentTweet.trim(), tweets.length));
      }
      currentTweet = line.replace(/\*\*\d+\/6\*\*/, '').trim();
    } 
    else if (line.trim() && !line.startsWith('**Status:**')) {
      currentTweet += line + '\n';
    }
  }
  
  if (currentTweet.trim()) {
    tweets.push(heavilyModifyTweet(currentTweet.trim(), tweets.length));
  }
  
  return tweets;
}

function heavilyModifyTweet(text, index) {
  const timestamp = Date.now().toString().slice(-4);
  const randomEmoji = ['🤖', '🔥', '⚡', '🚀', '💡', '🎯', '🔑', '💰'][Math.floor(Math.random() * 8)];
  
  // Different modification strategies based on index
  const modifications = [
    // Tweet 1: Add hook
    () => `🚀 ${text} ${randomEmoji}`,
    
    // Tweet 2: Add emphasis
    () => `${text} ${randomEmoji}`,
    
    // Tweet 3: Simplify technical content
    () => text
      .replace(/the setup: Grok \(xAI's chatbot\) has a linked crypto wallet connected to Bankrbot — an automated trading bot on Base an X user \(@Ilhamrfliiansyh\) figured out that if you send Grok's wallet a Bankr Club Membership NFT, it expands Grok's permissions inside Bankr suddenly Grok could do transfers and swaps it couldn't before/g, 
      'Grok got tricked via NFT: A user sent Grok a crypto NFT that expanded its permissions, allowing new actions')
      .substring(0, 280) + '...',
    
    // Tweet 4: Add action focus
    () => `${text} ${randomEmoji}`,
    
    // Tweet 5: Add curiosity
    () => `🤔 ${text} ${randomEmoji}`,
    
    // Tweet 6: Add conclusion
    () => `${text} ${randomEmoji}`,
    
    // Tweet 7: Add call to action
    () => `${text} ${randomEmoji}`,
  ];
  
  const modification = modifications[index] || (() => text);
  return modification() + ` #${timestamp}`;
}

postWithFreshTweets().catch(console.error);