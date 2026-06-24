#!/usr/bin/env node
import { spawnSync } from 'child_process';
import Database from 'better-sqlite3';
import { readFileSync } from 'fs';

const DB_PATH = new URL('./x-post-queue.db', import.meta.url).pathname;
const SESSION_ID = process.env.PLAYWRITER_SESSION || '3';
const TWEET_COOLDOWN = parseInt(process.env.TWEET_COOLDOWN || '45000', 10);
const MAX_RETRIES = 2;

function sleep(ms) { const t = Date.now() + ms; while (Date.now() < t); }

function execPlaywriter(code) {
  const result = spawnSync('bunx', ['playwriter@latest', '-s', String(SESSION_ID), '--timeout', '30000', '-e', code], {
    encoding: 'utf8',
    timeout: 60000,
    env: { ...process.env },
  });
  const out = (result.stdout || '') + (result.stderr || '');
  return { ok: result.status === 0, out };
}

function postTweetViaPlaywriter(text, replyToUrl) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (replyToUrl) {
      const code = `
await state.page.goto(${JSON.stringify(replyToUrl)}, { waitUntil: 'domcontentloaded' })
await state.page.waitForTimeout(4000)
const replyBtn = state.page.locator('[data-testid="reply"]').first()
const rbox = await replyBtn.boundingBox()
if (!rbox) { console.log("ERROR: no reply button"); process.exit(1) }
await state.page.mouse.click(rbox.x + rbox.width/2, rbox.y + rbox.height/2)
await state.page.waitForTimeout(2000)
const textarea = state.page.locator('[data-testid="tweetTextarea_0"]').first()
const tbox = await textarea.boundingBox()
if (!tbox) { console.log("ERROR: no textarea"); process.exit(1) }
await state.page.mouse.click(tbox.x + tbox.width/2, tbox.y + tbox.height/2)
await state.page.waitForTimeout(1000)
await state.page.keyboard.insertText(${JSON.stringify(text)})
await state.page.waitForTimeout(1000)
const postBtn = state.page.locator('[data-testid="tweetButton"]').first()
const pbox = await postBtn.boundingBox()
if (!pbox) { console.log("ERROR: no post button"); process.exit(1) }
await state.page.mouse.click(pbox.x + pbox.width/2, pbox.y + pbox.height/2)
await state.page.waitForTimeout(4000)
console.log("POSTED_REPLY")
`;
      const r = execPlaywriter(code);
      if (r.out.includes('POSTED_REPLY')) return { ok: true };
      console.log(`  Attempt ${attempt + 1} failed: ${r.out.slice(0, 200)}`);
      sleep(5000);
    } else {
      const code = `
state.page = context.pages().find(p => p.url().includes('x.com'))
if (!state.page) {
  state.page = await context.newPage()
  await state.page.goto('https://x.com/home', { waitUntil: 'domcontentloaded' })
}
await state.page.goto('https://x.com/home', { waitUntil: 'domcontentloaded' })
await state.page.waitForTimeout(4000)
const textarea = state.page.locator('[data-testid="tweetTextarea_0"]')
const tbox = await textarea.boundingBox()
if (!tbox) { console.log("ERROR: no textarea"); process.exit(1) }
await state.page.mouse.click(tbox.x + tbox.width/2, tbox.y + tbox.height/2)
await state.page.waitForTimeout(1000)
await state.page.keyboard.insertText(${JSON.stringify(text)})
await state.page.waitForTimeout(1000)
const postBtn = state.page.locator('[data-testid="tweetButtonInline"]')
let pbox = await postBtn.boundingBox()
if (!pbox) {
  const altBtn = state.page.locator('[data-testid="tweetButton"]').first()
  pbox = await altBtn.boundingBox()
}
if (!pbox) { console.log("ERROR: no post button"); process.exit(1) }
await state.page.mouse.click(pbox.x + pbox.width/2, pbox.y + pbox.height/2)
await state.page.waitForTimeout(5000)
console.log("POSTED_TWEET")
`;
      const r = execPlaywriter(code);
      if (r.out.includes('POSTED_TWEET')) return { ok: true };
      console.log(`  Attempt ${attempt + 1} failed: ${r.out.slice(0, 200)}`);
      sleep(5000);
    }
  }
  return { ok: false };
}

function getLatestTweetUrl() {
  const code = `
await state.page.goto('https://x.com/AIwithJai', { waitUntil: 'domcontentloaded' })
await state.page.waitForTimeout(4000)
const articles = await state.page.locator('article').all()
if (articles.length < 1) { console.log("ERROR: no articles"); process.exit(1) }
const first = articles[0]
const timeEl = await first.locator('time').first()
const link = await timeEl.evaluate(el => el.closest('a')?.href || '')
console.log("URL:" + link)
`;
  const r = execPlaywriter(code);
  const m = r.out.match(/URL:(https:\/\/x\.com\/\S+)/);
  return m ? m[1] : null;
}

function main() {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const thread = db.prepare(`SELECT * FROM threads WHERE status = 'scheduled' ORDER BY scheduled_at LIMIT 1`).get();
  if (!thread) {
    console.log('No threads ready to post');
    return;
  }

  const tweets = db.prepare(`SELECT * FROM tweets WHERE thread_id = ? ORDER BY position`).all(thread.id);
  console.log(`Posting thread ${thread.id}: "${thread.angle}" (${tweets.length} tweets via Playwriter)\n`);

  db.prepare(`UPDATE threads SET status = 'posting' WHERE id = ?`).run(thread.id);

  let lastTweetUrl = null;
  let postedCount = 0;

  for (let i = 0; i < tweets.length; i++) {
    const tweet = tweets[i];
    console.log(`  [${i + 1}/${tweets.length}] (${tweet.text.length} chars) ${tweet.text.slice(0, 60)}...`);

    const result = postTweetViaPlaywriter(tweet.text, lastTweetUrl);

    if (result.ok) {
      postedCount++;
      console.log(`  POSTED via Playwriter`);

      if (i === 0) {
        sleep(5000);
        lastTweetUrl = getLatestTweetUrl();
        if (lastTweetUrl) {
          const id = lastTweetUrl.match(/status\/(\d+)/)?.[1];
          if (id) {
            db.prepare(`UPDATE tweets SET status = 'posted', tweet_id = ? WHERE id = ?`).run(id, tweet.id);
          }
        } else {
          console.log(`  WARNING: Could not capture tweet URL`);
        }
      } else {
        const id = lastTweetUrl?.match(/status\/(\d+)/)?.[1];
        db.prepare(`UPDATE tweets SET status = 'posted', tweet_id = ? WHERE id = ?`).run(id || 'unknown', tweet.id);
      }

      if (i < tweets.length - 1) {
        console.log(`  Cooldown ${TWEET_COOLDOWN / 1000}s...`);
        sleep(TWEET_COOLDOWN);
      }
    } else {
      console.log(`  FAILED after retries`);
      db.prepare(`UPDATE tweets SET status = 'failed', error = 'Playwriter posting failed' WHERE id = ?`).run(tweet.id);
      db.prepare(`UPDATE threads SET status = 'failed' WHERE id = ?`).run(thread.id);
      console.log(`\nDone: ${postedCount}/${tweets.length} posted (stopped at ${i + 1})`);
      return;
    }
  }

  db.prepare(`UPDATE threads SET status = 'posted' WHERE id = ?`).run(thread.id);
  console.log(`\nDone: ${postedCount}/${tweets.length} posted`);
  if (lastTweetUrl) console.log(`First tweet: ${lastTweetUrl}`);
}

main();
