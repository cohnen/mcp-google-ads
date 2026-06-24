#!/usr/bin/env node

/**
 * repost-thread.mjs — Repost (quote tweet or re-post) a previous tweet
 *
 * Usage:
 *   node repost-thread.mjs --tweet-id 1234567890                # Quote tweet
 *   node repost-thread.mjs --text "New text here"               # Post as fresh tweet
 *   node repost-thread.mjs --from-queue                         # Process repost-queue.md
 *   node repost-thread.mjs --from-queue --dry-run               # Preview only
 *
 * Reads from: analytics/repost-queue.md
 * Posts via: xurl (X API)
 * Tracks in: x-post-queue.db (reposts table)
 */

import Database from 'better-sqlite3';
import { spawnSync } from 'child_process';
import { writeFileSync, unlinkSync, readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'x-post-queue.db');
const REPOST_QUEUE_PATH = join(__dirname, '../../analytics/repost-queue.md');
const XURL_PATH = process.env.XURL_PATH || `${process.env.HOME}/.local/bin/xurl`;

const DRY_RUN = process.argv.includes('--dry-run');
const FROM_QUEUE = process.argv.includes('--from-queue');
const TWEET_ID = process.argv.find((a, i) => process.argv[i - 1] === '--tweet-id');
const TEXT = process.argv.find((a, i) => process.argv[i - 1] === '--text');

// ── bird helpers ──────────────────────────────────────────────

function birdCmd(subcommand, text) {
  const tmpFile = join(`/tmp/bird-repost-${Date.now()}.txt`);
  try {
    writeFileSync(tmpFile, text, 'utf8');
    const result = spawnSync(
      'bash',
      ['-c', `source ~/.config/bird/auth.env && bird ${subcommand} "$(cat '${tmpFile}')" --plain 2>&1`],
      { encoding: 'utf8', timeout: 30000 },
    );
    const output = (result.stdout || '') + (result.stderr || '');
    if (output.includes('[ok]')) {
      const urlMatch = output.match(/url:\s*(https:\/\/x\.com\/\S+\/status\/(\d+))/);
      return { success: true, tweetId: urlMatch?.[2], output: output.trim() };
    }
    return { success: false, error: output.slice(0, 500) };
  } catch (err) {
    return { success: false, error: err.message?.slice(0, 500) };
  } finally {
    try { unlinkSync(tmpFile); } catch {}
  }
}

function xPostViaXurl(text) {
  // Use xurl (OAuth1 API) — works headless but requires API credits
  const escaped = text.replace(/'/g, "'\\''");
  const result = spawnSync(
    'bash',
    ['-c', `${XURL_PATH} --auth oauth1 post '${escaped}' 2>&1`],
    { encoding: 'utf8', timeout: 30000 },
  );
  const output = (result.stdout || '') + (result.stderr || '');
  const idMatch = output.match(/"id"\s*:\s*"?(\d+)/) || output.match(/status\/(\d+)/);
  if (result.status === 0 || idMatch) {
    return { success: true, tweetId: idMatch?.[1], output: output.trim() };
  }
  return { success: false, error: output.slice(0, 500) };
}

function xPostViaPlaywriter(text) {
  // Fallback: use playwriter to post via Chrome browser session
  // Requires Chrome running with Playwriter extension active on x.com
  const escaped = text.replace(/'/g, "'\\''");
  const script = `state.page = context.pages().find(p => p.url().includes('x.com')) ?? (await context.newPage()); await state.page.goto('https://x.com/compose/post', { waitUntil: 'domcontentloaded' }); await state.page.waitForTimeout(2000); await state.page.keyboard.type('${escaped}', { delay: 10 }); await state.page.waitForTimeout(500); await state.page.keyboard.press('Control+Enter'); await state.page.waitForTimeout(3000); console.log('URL:', state.page.url());`;
  const result = spawnSync(
    'bunx',
    ['playwriter@latest', '-s', 'repost-' + Date.now(), '-e', `'${script.replace(/'/g, "'\\''")}'`],
    { encoding: 'utf8', timeout: 60000 },
  );
  const output = (result.stdout || '') + (result.stderr || '');
  if (output.includes('status/') || output.includes('compose/post') === false) {
    const idMatch = output.match(/status\/(\d+)/);
    return { success: true, tweetId: idMatch?.[1], output: output.trim() };
  }
  return { success: false, error: output.slice(0, 500) };
}

function xPost(text) {
  // Try xurl (API) first, fall back to playwriter (browser) per MEMORY.md directive
  const apiResult = xPostViaXurl(text);
  if (apiResult.success) return apiResult;

  // If API failed due to credits, try playwriter
  if (apiResult.error?.includes('CreditsDepleted') || apiResult.error?.includes('credits')) {
    console.log('  API credits depleted, falling back to playwriter...');
    return xPostViaPlaywriter(text);
  }

  return apiResult;
}

function xRepost(tweetId) {
  const result = spawnSync(
    'bash',
    ['-c', `${XURL_PATH} --auth oauth1 repost ${tweetId} 2>&1`],
    { encoding: 'utf8', timeout: 15000 },
  );
  const output = (result.stdout || '') + (result.stderr || '');
  if (result.status !== 0) {
    return { success: false, error: output.slice(0, 500) };
  }
  return { success: true, output: output.trim() };
}

function xReadMetrics(tweetId) {
  const result = spawnSync(
    'bash',
    ['-c', `${XURL_PATH} --auth oauth1 read ${tweetId} 2>&1`],
    { encoding: 'utf8', timeout: 15000 },
  );
  const output = (result.stdout || '') + (result.stderr || '');
  return output;
}

// ── Normalize quotes for matching ────────────────────────────

function normalizeQuotes(str) {
  // Normalize curly quotes/apostrophes to straight equivalents for LIKE matching
  return str
    .replace(/[\u2018\u2019]/g, "'")  // single curly quotes
    .replace(/[\u201C\u201D]/g, '"')  // double curly quotes
    .replace(/\u2026/g, '...')        // ellipsis
    .replace(/\u2013/g, '-')          // en dash
    .replace(/\u2014/g, '--');        // em dash
}

// ── DB setup ──────────────────────────────────────────────────

function ensureRepostsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS reposts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      original_tweet_id TEXT NOT NULL,
      original_hook TEXT,
      repost_tweet_id TEXT,
      status TEXT DEFAULT 'pending',
      repost_type TEXT DEFAULT 'fresh',
      scheduled_at TEXT,
      posted_at TEXT,
      error TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);
}

// ── Parse repost queue ────────────────────────────────────────

function parseRepostQueue() {
  if (!existsSync(REPOST_QUEUE_PATH)) {
    console.log('No repost queue found at', REPOST_QUEUE_PATH);
    return [];
  }

  const content = readFileSync(REPOST_QUEUE_PATH, 'utf8');
  const reposts = [];

  // Parse the schedule table
  const scheduleSection = content.match(/## Repost Schedule[\s\S]*?(?=##|$)/);
  if (!scheduleSection) {
    console.log('No schedule section found in repost queue');
    return [];
  }

  const lines = scheduleSection[0].split('\n');
  for (const line of lines) {
    // Match: | Jun 9 | "hook text..." | X | Repost verbatim |
    const match = line.match(/^\|\s*(\w+ \d+)\s*\|\s*[""](.+?)["""]\s*\|\s*(\w+)\s*\|\s*(.+?)\s*\|/);
    if (match) {
      reposts.push({
        date: match[1],
        hook: match[2],
        platform: match[3],
        action: match[4].trim(),
      });
    }
  }

  return reposts;
}

// ── Main ──────────────────────────────────────────────────────

function main() {
  // Direct tweet mode
  if (TWEET_ID && TEXT) {
    console.log(`Posting fresh tweet: "${TEXT.slice(0, 60)}..."`);
    if (DRY_RUN) {
      console.log('[DRY RUN] Would post');
      return;
    }
    const result = xPost(TEXT);
    if (result.success) {
      console.log(`POSTED: ${result.tweetId}`);
    } else {
      console.error(`FAILED: ${result.error}`);
    }
    return;
  }

  if (TWEET_ID) {
    console.log(`Reposting tweet ${TWEET_ID}`);
    if (DRY_RUN) {
      console.log('[DRY RUN] Would repost');
      return;
    }
    const result = xRepost(TWEET_ID);
    if (result.success) {
      console.log(`REPOSTED: tweet ${TWEET_ID}`);
    } else {
      console.error(`FAILED: ${result.error}`);
    }
    return;
  }

  // Queue mode
  if (!FROM_QUEUE) {
    console.log('Usage: node repost-thread.mjs --from-queue [--dry-run]');
    console.log('       node repost-thread.mjs --tweet-id ID [--text "fresh text"]');
    process.exit(1);
  }

  const reposts = parseRepostQueue();
  if (reposts.length === 0) {
    console.log('No reposts to process');
    return;
  }

  // Filter to X-only reposts that are eligible today or earlier
  const now = new Date();
  const currentYear = now.getFullYear();
  const eligible = reposts.filter(r => {
    if (r.platform !== 'X') return false;
    const dateStr = `${currentYear} ${r.date}`;
    const scheduled = new Date(dateStr);
    return !isNaN(scheduled.getTime()) && scheduled <= now;
  });

  if (eligible.length === 0) {
    console.log(`No eligible X reposts today (${now.toISOString().split('T')[0]}).`);
    console.log(`Total in queue: ${reposts.length}, X-only: ${reposts.filter(r => r.platform === 'X').length}`);
    return;
  }

  console.log(`Found ${eligible.length} eligible repost(s):`);
  for (const r of eligible) {
    console.log(`  ${r.date} | ${r.hook.slice(0, 60)} | ${r.action}`);
  }

  if (DRY_RUN) {
    console.log('\n[DRY RUN] Would repost the above');
    return;
  }

  // Find original tweet IDs from posted threads matching the hooks
  const db = new Database(DB_PATH, { readonly: false });
  db.pragma('journal_mode = WAL');
  ensureRepostsTable(db);

  for (const repost of eligible) {
    // Look up the original tweet by matching hook text in the threads table
    // Normalize quotes on both sides to handle curly vs straight mismatch
    const searchHook = normalizeQuotes(repost.hook);
    const original = db.prepare(`
      SELECT t.id as thread_id, t.hook, tw.tweet_id
      FROM threads t
      JOIN tweets tw ON tw.thread_id = t.id AND tw.position = 1
      WHERE t.status = 'posted'
        AND tw.tweet_id IS NOT NULL
        AND (
          REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(t.hook, CHAR(8216), ''''), CHAR(8217), ''''), CHAR(8220), '"'), CHAR(8221), '"'), CHAR(8230), '...'), CHAR(8212), '--') LIKE ?
          OR REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(t.hook, CHAR(8216), ''''), CHAR(8217), ''''), CHAR(8220), '"'), CHAR(8221), '"'), CHAR(8230), '...'), CHAR(8212), '--') LIKE ?
        )
      ORDER BY t.posted_at DESC
      LIMIT 1
    `).get(`%${searchHook.slice(0, 30)}%`, `%${searchHook.slice(0, 20)}%`);

    if (!original) {
      console.log(`  SKIP: No original tweet found for "${repost.hook.slice(0, 40)}..."`);
      continue;
    }

    // Check if already reposted
    const existing = db.prepare(
      'SELECT id FROM reposts WHERE original_tweet_id = ? AND status = ?'
    ).get(original.tweet_id, 'posted');

    if (existing) {
      console.log(`  SKIP: Already reposted tweet ${original.tweet_id}`);
      continue;
    }

    console.log(`\n  Reposting tweet ${original.tweet_id}: "${original.hook?.slice(0, 50)}..."`);

    // For "Repost verbatim" — post the same text as a fresh tweet
    // (X API repost/retweet is silent, so we re-post as new for engagement)
    if (repost.action.toLowerCase().includes('verbatim')) {
      const originalTweet = db.prepare(
        'SELECT text FROM tweets WHERE thread_id = ? AND position = 1'
      ).get(original.thread_id);

      if (!originalTweet) {
        console.log('  SKIP: Could not read original tweet text');
        continue;
      }

      const result = xPost(originalTweet.text);

      if (result.success) {
        db.prepare(`
          INSERT INTO reposts (original_tweet_id, original_hook, repost_tweet_id, status, repost_type, posted_at)
          VALUES (?, ?, ?, 'posted', 'fresh', datetime('now'))
        `).run(original.tweet_id, original.hook, result.tweetId);
        console.log(`  POSTED fresh: ${result.tweetId}`);
      } else {
        db.prepare(`
          INSERT INTO reposts (original_tweet_id, original_hook, status, repost_type, error)
          VALUES (?, ?, 'failed', 'fresh', ?)
        `).run(original.tweet_id, original.hook, result.error);
        console.error(`  FAILED: ${result.error}`);
      }
    } else {
      // Quote tweet or other action
      const result = xRepost(original.tweet_id);
      if (result.success) {
        db.prepare(`
          INSERT INTO reposts (original_tweet_id, original_hook, status, repost_type, posted_at)
          VALUES (?, ?, 'posted', 'retweet', datetime('now'))
        `).run(original.tweet_id, original.hook);
        console.log(`  REPOSTED (retweet)`);
      } else {
        db.prepare(`
          INSERT INTO reposts (original_tweet_id, original_hook, status, repost_type, error)
          VALUES (?, ?, 'failed', 'retweet', ?)
        `).run(original.tweet_id, original.hook, result.error);
        console.error(`  FAILED: ${result.error}`);
      }
    }
  }

  db.close();
}

main();
