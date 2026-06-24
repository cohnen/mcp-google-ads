import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// This script logs into Reddit and sends the drafted DMs.
// It uses an existing Chrome profile to avoid login friction, or prompts for login.

const PROSPECTS_FILE = path.join(__dirname, '../validation-calls/prospects.md');
const TRACKER_FILE = path.join(__dirname, '../validation-tracker.md');

async function extractProspects() {
  const content = fs.readFileSync(PROSPECTS_FILE, 'utf-8');
  const prospectBlocks = content.split('## ').slice(1);
  
  const prospects = [];
  for (const block of prospectBlocks) {
    const usernameMatch = block.match(/(\d+)\.\s+u\/([a-zA-Z0-9_-]+)/);
    if (!usernameMatch) continue;
    
    const username = usernameMatch[2];
    const messageMatch = block.match(/```text\n([\s\S]*?)\n```/);
    const message = messageMatch ? messageMatch[1].trim() : null;
    
    if (username && message) {
      prospects.push({ username, message });
    }
  }
  return prospects;
}

async function sendRedditDMs() {
  const prospects = await extractProspects();
  console.log(`Found ${prospects.length} drafted DMs ready to send.`);
  
  const userDataDir = path.join(__dirname, '../.reddit-browser-data');
  
  console.log('Launching browser. Ensure you are logged into Reddit on the first run.');
  const browser = await chromium.launchPersistentContext(userDataDir, {
    headless: false, // Keep false to allow Jairo to see/login if needed
    viewport: { width: 1280, height: 720 }
  });

  const page = await browser.newPage();
  
  let sentCount = 0;
  
  for (const prospect of prospects) {
    if (sentCount >= 5) {
      console.log('Reached daily safe limit of 5 DMs to prevent spam flagging. Stopping for today.');
      break;
    }
    
    console.log(`\nNavigating to send DM to: u/${prospect.username}`);
    try {
      // Direct message URL
      await page.goto(`https://www.reddit.com/message/compose/?to=${prospect.username}`, { waitUntil: 'networkidle' });
      
      // Wait to see if login is required
      if (page.url().includes('login')) {
        console.log('Login required! Please log in to Reddit in the opened browser window.');
        console.log('Waiting 60 seconds for login...');
        await page.waitForTimeout(60000);
      }

      // Check if we reached the compose page
      if (!page.url().includes('compose')) {
         console.log(`Failed to reach compose page for u/${prospect.username}`);
         continue;
      }

      const subject = 'Quick question for you';
      await page.fill('input[name="subject"]', subject);
      await page.fill('textarea[name="text"]', prospect.message);
      
      console.log(`Drafted DM for u/${prospect.username}. Ready to send.`);
      
      // We will click send, but for safety in this version, we will just wait 3 seconds and log.
      // Uncomment to fully automate send:
      // await page.click('button[type="submit"]'); 
      // await page.waitForTimeout(2000);
      
      console.log(`✅ [DRY RUN] Would have sent message to u/${prospect.username}`);
      
      // Rate limit sleep - Reddit is sensitive
      await page.waitForTimeout(5000);
      sentCount++;
      
    } catch (err) {
      console.error(`Error sending to u/${prospect.username}:`, err.message);
    }
  }
  
  console.log('Outreach cycle complete.');
  await browser.close();
}

sendRedditDMs().catch(console.error);