#!/usr/bin/env node

import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

// New OAuth 2.0 credentials
const OAuth2Credentials = {
  appKey: 'leOHsaFDXCozXvF9aoqRLTZmJ',
  appSecret: 'oKFb14pG79srLQLRve4udjskQG545fU0HAhUjHrbi6wnqm5YG6',
  accessToken: 'SkVvWjZ3TGRCdWJwbS1pN2lsRzd6dWxvQXFCbWxTT3BaN2FkME5PQVJ3Q2JmOjE3NzgxMDk2NTc1ODk6MTowOmF0OjE',
  accessSecret: null, // OAuth 2.0 doesn't use accessSecret
};

async function postWithOAuth2() {
  try {
    console.log('🔐 Testing new OAuth 2.0 credentials...');
    
    // Create client with OAuth 2.0
    const client = new TwitterApi({
      appKey: OAuth2Credentials.appKey,
      appSecret: OAuth2Credentials.appSecret,
      accessToken: OAuth2Credentials.accessToken,
    });
    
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

postWithOAuth2().catch(console.error);