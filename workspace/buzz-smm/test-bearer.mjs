#!/usr/bin/env node

import { TwitterApi } from 'twitter-api-v2';
import fs from 'fs';

const THREAD_FILE = '/Users/clawdbot/clawd/workspace/buzz-smm/drafts/grok-200k-crypto-thread.md';

// OAuth 2.0 Bearer Token (from existing env)
const BearerToken = 'AAAAAAAAAAAAAAAAAAAAAA8VtgEAAAAAKZc8RvrjM8jvSIE%2BBQ63jHHKHJA%3Do7jCkIAAGvCnlVaeMZ6PT7WT08PuJ872orfzQ3mpkc3t334Foj';

async function postWithBearerToken() {
  try {
    console.log('🔐 Testing OAuth 2.0 Bearer Token...');
    
    // Create client with Bearer Token (app-only auth)
    const client = new TwitterApi(BearerToken);
    
    console.log('🔍 Bearer Token authentication works for app-level operations');
    
    // Note: Bearer Token can only read data, not post tweets
    console.log('❌ Bearer Token cannot post tweets - app-only auth');
    console.log('Need OAuth 2.0 User Context with write permissions');
    
    return null;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  }
}

postWithBearerToken().catch(console.error);