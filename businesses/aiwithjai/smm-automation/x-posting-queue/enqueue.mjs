import Database from 'better-sqlite3';
import { readFileSync, existsSync } from 'fs';
import { dirname, join, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'x-post-queue.db');

function parseThreadFile(filePath) {
  const content = readFileSync(filePath, 'utf8');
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

      const rawText = tweetMatch[2]
        .replace(/⬇️/g, '')
        .trim();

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
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: node enqueue.mjs <thread-file.md> [--schedule <YYYY-MM-DDTHH:MM>]');
    console.error('  Without --schedule: auto-fills next available posting slots');
    console.error('  With --schedule: uses exact date for all threads');
    process.exit(1);
  }

  const filePath = args[0];
  const scheduleIdx = args.indexOf('--schedule');
  const explicitSchedule = scheduleIdx !== -1 && args[scheduleIdx + 1] ? args[scheduleIdx + 1] : null;
  const autoSlot = !explicitSchedule;

  if (!existsSync(DB_PATH)) {
    console.error('DB not found. Run init-db.mjs first.');
    process.exit(1);
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const threads = parseThreadFile(filePath);
  const sourceFile = basename(filePath);

  let autoSlots = [];
  if (autoSlot) {
    autoSlots = fillSlots(db, threads.length, new Date());
    console.log(`Auto-scheduling ${threads.length} threads into next available slots:`);
    for (const s of autoSlots) console.log(`  ${s}`);
    console.log();
  }

  const insertThread = db.prepare(`
    INSERT INTO threads (source_file, hook, angle, status, scheduled_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertTweet = db.prepare(`
    INSERT INTO tweets (thread_id, position, text, is_cta, status)
    VALUES (?, ?, ?, ?, 'pending')
  `);

  const enqueueAll = db.transaction(() => {
    let totalTweets = 0;
    let warnings = 0;

    for (let i = 0; i < threads.length; i++) {
      const thread = threads[i];
      const scheduledAt = explicitSchedule || autoSlots[i];
      const result = insertThread.run(sourceFile, thread.hook, thread.angle, 'scheduled', scheduledAt);
      const threadId = result.lastInsertRowid;

      for (const tweet of thread.tweets) {
        insertTweet.run(threadId, tweet.position, tweet.text, tweet.is_cta);
        totalTweets++;
        if (tweet.over_280) warnings++;
      }

      console.log(`  Thread ${threadId}: "${thread.angle}" — ${thread.tweets.length} tweets [${scheduledAt}]`);
      for (const tweet of thread.tweets) {
        if (tweet.over_280) {
          console.warn(`    ⚠️ T${tweet.position}: ${tweet.char_count} chars (over 280)`);
        }
      }
    }

    console.log(`\nEnqueued ${threads.length} threads, ${totalTweets} tweets from ${sourceFile}`);
    if (warnings) console.log(`⚠️ ${warnings} tweets exceed 280 chars`);
  });

  enqueueAll();
  db.close();
}

main();
