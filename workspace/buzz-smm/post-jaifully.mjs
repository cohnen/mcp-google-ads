#!/usr/bin/env node

import { config } from 'dotenv';
import { readFileSync } from 'fs';
import fetch from 'node-fetch';

config(); // Use local .env file

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function postViaJaifully() {
  try {
    console.log('🔐 Trying Jaifully API...');
    
    // Read thread content
    const threadContent = readFileSync(THREAD_FILE, 'utf8');
    const tweets = parseThread(threadContent);
    
    console.log(`📝 Found ${tweets.length} tweets to post via Jaifully`);
    
    // Get Jaifully credentials
    const jaifullyUrl = process.env.JAIFULLY_API_URL;
    const jaifullyKey = process.env.JAIFULLY_API_KEY;
    const accountId = process.env.JAIFULLY_TWITTER_ACCOUNT_ID_AI_WITHJAI;
    
    if (!jaifullyUrl || !jaifullyKey || !accountId) {
      throw new Error('Jaifully credentials not found in .env');
    }
    
    // Post first tweet
    console.log('🚀 Posting first tweet via Jaifully...');
    
    const firstTweetResponse = await fetch(`${jaifullyUrl}/posts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jaifullyKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        account_id: accountId,
        content: tweets[0],
        media: [],
        scheduled_at: null, // Post immediately
      }),
    });
    
    if (!firstTweetResponse.ok) {
      const errorText = await firstTweetResponse.text();
      throw new Error(`Jaifully first tweet failed: ${firstTweetResponse.status} - ${errorText}`);
    }
    
    const firstTweetData = await firstTweetResponse.json();
    const tweetIds = [firstTweetData.data.id];
    
    console.log(`✅ First tweet posted: ${firstTweetData.data.id}`);
    
    // Post remaining tweets as replies
    for (let i = 1; i < tweets.length; i++) {
      console.log(`📤 Posting tweet ${i + 1}/${tweets.length} as reply...`);
      
      const replyResponse = await fetch(`${jaifullyUrl}/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${jaifullyKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          account_id: accountId,
          content: tweets[i],
          media: [],
          scheduled_at: null,
          reply_to_tweet_id: tweetIds[tweetIds.length - 1], // Reply to previous tweet
        }),
      });
      
      if (!replyResponse.ok) {
        const errorText = await replyResponse.text();
        throw new Error(`Jaifully reply ${i + 1} failed: ${replyResponse.status} - ${errorText}`);
      }
      
      const replyData = await replyResponse.json();
      tweetIds.push(replyData.data.id);
      
      console.log(`✅ Reply ${i + 1} posted: ${replyData.data.id}`);
      
      // Wait 10 seconds between posts
      await new Promise(resolve => setTimeout(resolve, 10000));
    }
    
    console.log('✅ Thread posted successfully via Jaifully!');
    console.log('🔗 Thread IDs:', tweetIds.join(', '));
    
    return tweetIds;
    
  } catch (error) {
    console.error('❌ Jaifully error:', error.message);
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

postViaJaifully().catch(console.error);