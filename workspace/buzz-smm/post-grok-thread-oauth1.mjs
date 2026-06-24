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

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

async function postThread() {
  try {
    console.log('🧵 Reading thread content...');
    
    const threadContent = fs.readFileSync(THREAD_FILE, 'utf8');
    const tweets = parseThread(threadContent);
    
    console.log(`📝 Found ${tweets.length} tweets in thread`);
    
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
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
    }
    
    console.log('✅ Thread posted successfully!');
    console.log('🔗 Thread IDs:', tweetIds.join(', '));
    
    return tweetIds;
    
  } catch (error) {
    console.error('❌ Error posting thread:', error.message);
    throw error;
  }
}

function parseThread(content) {
  const lines = content.split('\n');
  const tweets = [];
  let currentTweet = '';
  
  for (const line of lines) {
    if (line.startsWith('**') && line.includes('/6')) {
      // This is a tweet marker
      if (currentTweet.trim()) {
        tweets.push(currentTweet.trim());
      }
      currentTweet = line.replace(/\*\*\d+\/6\*\*/, '').trim();
    } else if (line.startsWith('---') || line.startsWith('**Suggested post time:**')) {
      // End of thread content
      if (currentTweet.trim()) {
        tweets.push(currentTweet.trim());
      }
      break;
    } else if (line.trim() && !line.startsWith('#')) {
      currentTweet += line + '\n';
    }
  }
  
  // Add any remaining content
  if (currentTweet.trim()) {
    tweets.push(currentTweet.trim());
  }
  
  return tweets.map(tweet => 
    tweet.replace(/^[\s\n]+|[\s\n]+$/g, '') // Trim whitespace
         .replace(/\n+/g, ' ') // Replace newlines with spaces
         .trim()
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  postThread().catch(console.error);
}

export { postThread };