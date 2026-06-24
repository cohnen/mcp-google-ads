#!/usr/bin/env node

import Database from 'better-sqlite3';
import { readdirSync, readFileSync, existsSync } from 'fs';
import { dirname, join, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'x-post-queue.db');
const CONTENT_DIR = join(__dirname, '../../content/x-posts');
const JSON_OUTPUT = process.argv.includes('--json');

function parseThreadFile(filePath) {
  const content = readFileSync(filePath, 'utf8');

  const statusLine = content.match(/\*\*Status:\*\*\s*(.+)/i)?.[1]?.toLowerCase() || '';
  const hasApprovedMarker = /approved|✅|done|\*\*done\*\*/i.test(content.split('\n').slice(0, 15).join('\n'));
  const hasKilledMarker = /\bkilled\b|\brejected\b/i.test(statusLine);

  if (!hasApprovedMarker && !statusLine.includes('queued')) {
    return [];
  }
  if (hasKilledMarker) {
    return [];
  }

  const postSections = content.split(/^## Post /m).filter(s => s.trim().length > 0);
  const threads = [];

  for (const section of postSections) {
    const headerLine = section.split('\n')[0];
    const angleMatch = headerLine.match(/.+?\s*\((.+?)\)\s*$/);
    const hook = section.match(/\*\*Hook:\*\*\s*(.+)/)?.[1]?.trim();

    const tweetTexts = [];
    const tweetBlocks = section.split(/(?=\*\*T\d)/);

    for (const block of tweetBlocks) {
      const tweetMatch = block.match(/^\*\*T(\d+)[^*]*:\*\*\s*\n([\s\S]*)/);
      if (!tweetMatch) continue;

      const rawText = tweetMatch[2].replace(/⬇️/g, '').trim();
      if (!rawText) continue;

      const isCta = block.includes('reply') || parseInt(tweetMatch[1]) > 5;
      const charCount = [...rawText].length;

      tweetTexts.push({
        position: parseInt(tweetMatch[1]),
        text: rawText,
        is_cta: isCta ? 1 : 0,
        char_count: charCount,
        over_280: charCount > 280,
      });
    }

    if (tweetTexts.length > 0) {
      threads.push({
        angle: angleMatch?.[1] || 'unknown',
        hook: hook || '',
        tweets: tweetTexts,
      });
    }
  }

  return threads;
}

const POSTING_SLOTS = ['13:30', '17:30', '22:30'];
const SLOT_MINUTES = POSTING_SLOTS.map(s => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
});

function nextSlotAfter(date) {
  const d = new Date(date);
  d.setSeconds(0, 0);
  const utcMinutes = d.getUTCHours() * 60 + d.getUTCMinutes();

  for (let i = 0; i < SLOT_MINUTES.length; i++) {
    if (utcMinutes < SLOT_MINUTES[i]) {
      d.setUTCHours(Math.floor(SLOT_MINUTES[i] / 60), SLOT_MINUTES[i] % 60);
      return d;
    }
  }

  d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCHours(Math.floor(SLOT_MINUTES[0] / 60), SLOT_MINUTES[0] % 60);
  return d;
}

function fillSlots(db, count, startAfter) {
  const existing = db.prepare(`
    SELECT scheduled_at FROM threads
    WHERE status = 'scheduled' AND scheduled_at IS NOT NULL
    ORDER BY scheduled_at
  `).all().map(r => {
    const s = r.scheduled_at;
    return new Date(s.endsWith('Z') ? s : s + 'Z').getTime();
  });
  const taken = new Set(existing);

  const slots = [];
  let cursor = new Date(startAfter);

  while (slots.length < count) {
    const candidate = nextSlotAfter(cursor);
    const key = candidate.getTime();
    if (!taken.has(key)) {
      const iso = candidate.toISOString().replace('.000Z', '');
      slots.push(iso);
      taken.add(key);
    }
    cursor = new Date(candidate.getTime() + 60000);
  }

  return slots;
}

function main() {
  if (!existsSync(DB_PATH)) {
    console.error('DB not found at ' + DB_PATH);
    process.exit(1);
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const enqueuedSources = new Set(
    db.prepare(`SELECT DISTINCT source_file FROM threads`).all().map(r => r.source_file)
  );

  if (!existsSync(CONTENT_DIR)) {
    console.error('Content directory not found: ' + CONTENT_DIR);
    db.close();
    process.exit(1);
  }

  const mdFiles = readdirSync(CONTENT_DIR).filter(f => f.endsWith('.md'));

  const insertThread = db.prepare(`
    INSERT INTO threads (source_file, hook, angle, status, scheduled_at)
    VALUES (?, ?, ?, 'scheduled', ?)
  `);

  const insertTweet = db.prepare(`
    INSERT INTO tweets (thread_id, position, text, is_cta, status)
    VALUES (?, ?, ?, ?, 'pending')
  `);

  const enqueueAll = db.transaction(() => {
    let totalThreads = 0;
    let totalTweets = 0;
    let totalWarnings = 0;
    const results = [];

    for (const file of mdFiles) {
      if (enqueuedSources.has(file)) continue;

      const filePath = join(CONTENT_DIR, file);
      const threads = parseThreadFile(filePath);

      if (threads.length === 0) continue;

      const slots = fillSlots(db, threads.length, new Date());
      let fileThreads = 0;
      let fileTweets = 0;

      for (let i = 0; i < threads.length; i++) {
        const thread = threads[i];
        const result = insertThread.run(file, thread.hook, thread.angle, slots[i]);
        const threadId = result.lastInsertRowid;

        for (const tweet of thread.tweets) {
          insertTweet.run(threadId, tweet.position, tweet.text, tweet.is_cta);
          fileTweets++;
          if (tweet.over_280) totalWarnings++;
        }

        fileThreads++;
        results.push({ file, threadId, angle: thread.angle, scheduledAt: slots[i], tweets: thread.tweets.length });
      }

      totalThreads += fileThreads;
      totalTweets += fileTweets;
    }

    if (JSON_OUTPUT) {
      console.log(JSON.stringify({
        status: totalThreads > 0 ? 'enqueued' : 'noop',
        threadsEnqueued: totalThreads,
        tweetsEnqueued: totalTweets,
        warnings: totalWarnings,
        results,
      }, null, 2));
    } else if (totalThreads > 0) {
      console.log(`Enqueued ${totalThreads} threads (${totalTweets} tweets) from new content files:`);
      for (const r of results) {
        console.log(`  ${r.file}: Thread ${r.threadId} "${r.angle}" — ${r.tweets} tweets [${r.scheduledAt}]`);
      }
      if (totalWarnings) console.log(`⚠️ ${totalWarnings} tweets exceed 280 chars`);
    } else {
      console.log('No new approved content to enqueue. All content files already in queue.');
    }
  });

  enqueueAll();
  db.close();
}

main();
