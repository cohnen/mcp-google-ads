#!/usr/bin/env node

import { config } from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';

config();

async function testSimplePost() {
  try {
    console.log('🔐 Testing simple tweet under 280 chars...');
    
    const accessToken = process.env.X_ACCESS_TOKEN?.trim();
    
    if (!accessToken) {
      throw new Error('OAuth 2.0 access token not found in .env');
    }
    
    const client = new TwitterApi(accessToken);
    
    console.log('🔍 Checking authentication...');
    const me = await client.v2.me();
    console.log('✅ Authenticated as:', me.data.username);
    
    // Simple test tweet
    const testTweet = "Simple test tweet under 280 chars - this should work if credentials are correct 🚀";
    
    console.log('🚀 Posting simple test...');
    const result = await client.v2.tweet(testTweet);
    
    console.log('✅ Test tweet posted successfully!');
    console.log('🔗 Tweet ID:', result.data.id);
    
    // Delete the test tweet
    await client.v2.deleteTweet(result.data.id);
    console.log('🗑️ Test tweet deleted');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.data?.detail) {
      console.error('Details:', error.data.detail);
    }
    throw error;
  }
}

testSimplePost().catch(console.error);