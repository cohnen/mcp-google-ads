#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';

// Load environment variables from newsletter project
config({ path: '/Users/Shared/clawd/newsletter/.env' });

// Twitter API v2 client using OAuth 1.0a User Context
const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
});

const TWEET_IDS = ['2052152335388783083', '2052152336634536339'];

async function deleteThread() {
  try {
    console.log('🗑️ Deleting thread...');
    
    for (const tweetId of TWEET_IDS) {
      try {
        await client.v2.deleteTweet(tweetId);
        console.log(`✅ Deleted tweet ${tweetId}`);
      } catch (error) {
        console.log(`⚠️ Could not delete tweet ${tweetId}: ${error.message}`);
      }
    }
    
    console.log('✅ Thread deletion complete');
    
  } catch (error) {
    console.error('❌ Error deleting thread:', error.message);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  deleteThread().catch(console.error);
}

export { deleteThread };