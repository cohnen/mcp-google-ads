#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

config({ path: '/Users/Shared/clawd/newsletter/.env' });

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function postWithDirectOAuth2() {
  try {
    console.log('🔐 Testing direct OAuth 2.0 token usage...');
    
    // Try using the access token as a Bearer Token for OAuth 2.0 User Context
    const client = new TwitterApi(process.env.TWITTER_OAUTH2_ACCESS_TOKEN);
    
    console.log('🔍 Checking authentication...');
    const me = await client.v2.me();
    console.log('✅ Authenticated as:', me.data.username);
    
    // Parse thread
    const threadContent = fs.readFileSync(THREAD_FILE, 'utf8');
    const tweets = parseThread(threadContent);
    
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
      await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second delay
    }
    
    console.log('✅ Thread posted successfully!');
    console.log('🔗 Thread IDs:', tweetIds.join(', '));
    
    return tweetIds;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.data?.detail) {
      console.error('Details:', error.data.detail);
    }
    
    // Try alternative approach
    console.log('🔄 Trying alternative OAuth 2.0 approach...');
    try {
      // Use OAuth 2.0 with client credentials for app-level auth
      const client = new TwitterApi({
        appKey: process.env.TWITTER_API_KEY,
        appSecret: process.env.TWITTER_API_SECRET,
        accessToken: process.env.TWITTER_OAUTH2_ACCESS_TOKEN,
      });
      
      console.log('🔍 Alternative OAuth 2.0 authentication...');
      const me = await client.v2.me();
      console.log('✅ Authenticated as:', me.data.username);
      
      // If this works, proceed with posting
      const threadContent = fs.readFileSync(THREAD_FILE, 'utf8');
      const tweets = parseThread(threadContent);
      
      console.log(`📝 Found ${tweets.length} tweets to post`);
      
      const firstTweet = await client.v2.tweet(tweets[0]);
      const tweetIds = [firstTweet.data.id];
      
      for (let i = 1; i < tweets.length; i++) {
        const replyTweet = await client.v2.tweet({
          text: tweets[i],
          reply: {
            in_reply_to_tweet_id: tweetIds[tweetIds.length - 1]
          }
        });
        
        tweetIds.push(replyTweet.data.id);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
      
      console.log('✅ Thread posted successfully!');
      console.log('🔗 Thread IDs:', tweetIds.join(', '));
      
      return tweetIds;
      
    } catch (altError) {
      console.error('❌ Alternative approach also failed:', altError.message);
      throw altError;
    }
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

postWithDirectOAuth2().catch(console.error);