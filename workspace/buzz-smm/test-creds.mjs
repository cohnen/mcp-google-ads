#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';

config({ path: '/Users/Shared/clawd/newsletter/.env' });

// Test the current credentials
const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
});

async function testCredentials() {
  try {
    console.log('🔍 Testing current credentials...');
    
    // Test basic authentication
    const me = await client.v2.me();
    console.log('✅ Authenticated user:', me.data.username);
    
    // Check app permissions
    const app = await client.v2.getAppCredentials();
    console.log('✅ App info:', app.data.name);
    
    // Test tweet creation with a simple test
    const testTweet = await client.v2.tweet('Test tweet from API - will delete');
    console.log('✅ Tweet created successfully:', testTweet.data.id);
    
    // Clean up
    await client.v2.deleteTweet(testTweet.data.id);
    console.log('✅ Test tweet deleted');
    
    console.log('🎉 Credentials work fine!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Full error:', error);
  }
}

testCredentials();