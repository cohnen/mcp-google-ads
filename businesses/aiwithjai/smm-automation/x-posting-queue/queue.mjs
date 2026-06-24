import Database from 'better-sqlite3';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'x-post-queue.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

const command = process.argv[2] || 'status';

switch (command) {
  case 'status': {
    const threads = db.prepare(`
      SELECT id, source_file, hook, status, scheduled_at, posted_at
      FROM threads
      ORDER BY scheduled_at ASC
    `).all();

    if (threads.length === 0) {
      console.log('Queue is empty.');
      break;
    }

    const counts = { posted: 0, scheduled: 0, failed: 0, draft: 0, killed: 0 };
    for (const t of threads) {
      const tweetCount = db.prepare('SELECT COUNT(*) as c FROM tweets WHERE thread_id = ?').get(t.id).c;
      const postedCount = db.prepare("SELECT COUNT(*) as c FROM tweets WHERE thread_id = ? AND status = 'posted'").get(t.id).c;
      counts[t.status] = (counts[t.status] || 0) + 1;
      console.log(`#${t.id} [${t.status}] ${t.hook || t.angle || t.source_file} — ${postedCount}/${tweetCount} tweets${t.scheduled_at ? ` | sched: ${t.scheduled_at}` : ''}${t.posted_at ? ` | posted: ${t.posted_at}` : ''}`);
    }
    console.log(`\nSummary: ${counts.posted} posted, ${counts.scheduled} scheduled, ${counts.failed} failed, ${counts.draft} draft, ${counts.killed} killed`);
    break;
  }

  case 'threads': {
    const threads = db.prepare(`
      SELECT id, source_file, hook, angle, status, scheduled_at, posted_at
      FROM threads
      ORDER BY scheduled_at DESC
    `).all();

    for (const t of threads) {
      const tweetCount = db.prepare('SELECT COUNT(*) as c FROM tweets WHERE thread_id = ?').get(t.id).c;
      const postedCount = db.prepare("SELECT COUNT(*) as c FROM tweets WHERE thread_id = ? AND status = 'posted'").get(t.id).c;
      console.log(`#${t.id} [${t.status}] ${t.angle} — ${postedCount}/${tweetCount} posted${t.scheduled_at ? ` | sched: ${t.scheduled_at}` : ''}`);
    }
    break;
  }

  case 'next': {
    const now = new Date().toISOString();
    const threads = db.prepare(`
      SELECT id, hook, angle, status, scheduled_at
      FROM threads
      WHERE status = 'scheduled'
        AND (scheduled_at IS NULL OR scheduled_at <= ?)
      ORDER BY scheduled_at ASC
      LIMIT 5
    `).all(now);

    if (threads.length === 0) {
      const upcoming = db.prepare(`
        SELECT id, hook, angle, scheduled_at
        FROM threads
        WHERE status = 'scheduled'
        ORDER BY scheduled_at ASC
        LIMIT 3
      `).all();
      if (upcoming.length === 0) {
        console.log('Nothing scheduled.');
      } else {
        console.log('No threads ready to post yet. Upcoming:');
        for (const t of upcoming) {
          const tweetCount = db.prepare('SELECT COUNT(*) as c FROM tweets WHERE thread_id = ?').get(t.id).c;
          console.log(`  #${t.id} "${t.hook || t.angle}" — ${tweetCount} tweets — scheduled: ${t.scheduled_at}`);
        }
      }
      break;
    }

    for (const t of threads) {
      const tweets = db.prepare(`
        SELECT position, text, is_cta FROM tweets WHERE thread_id = ? ORDER BY position ASC
      `).all(t.id);
      console.log(`#${t.id} "${t.hook || t.angle}" — ${tweets.length} tweets — scheduled: ${t.scheduled_at}`);
      for (const tw of tweets) {
        const chars = [...tw.text].length;
        const over = chars > 280 ? ' ⚠️ OVER 280' : '';
        console.log(`  T${tw.position} (${chars}c${over}${tw.is_cta ? ' [CTA]' : ''}) ${tw.text.slice(0, 100)}${tw.text.length > 100 ? '...' : ''}`);
      }
    }
    break;
  }

  case 'kill': {
    const threadId = process.argv[3];
    if (!threadId) {
      console.error('Usage: node queue.mjs kill <thread-id>');
      process.exit(1);
    }
    const result = db.prepare("UPDATE threads SET status = 'killed', updated_at = datetime('now') WHERE id = ? AND status IN ('draft', 'scheduled')").run(threadId);
    console.log(`Killed thread ${threadId}: ${result.changes} row(s) affected`);
    break;
  }

  case 'reschedule': {
    const threadId = process.argv[3];
    const newTime = process.argv[4];
    if (!threadId || !newTime) {
      console.error('Usage: node queue.mjs reschedule <thread-id> <YYYY-MM-DDTHH:MM>');
      process.exit(1);
    }
    const result = db.prepare("UPDATE threads SET scheduled_at = ?, updated_at = datetime('now') WHERE id = ? AND status = 'approved'").run(newTime, threadId);
    console.log(`Rescheduled thread ${threadId} to ${newTime}: ${result.changes} row(s) affected`);
    break;
  }

  case 'approve': {
    const threadId = process.argv[3];
    const scheduledAt = process.argv[4];
    if (!threadId) {
      console.error('Usage: node queue.mjs approve <thread-id> [YYYY-MM-DDTHH:MM]');
      process.exit(1);
    }
    const result = db.prepare("UPDATE threads SET status = 'approved', scheduled_at = COALESCE(?, scheduled_at), updated_at = datetime('now') WHERE id = ? AND status = 'draft'").run(scheduledAt || null, threadId);
    console.log(`Approved thread ${threadId}${scheduledAt ? `, scheduled: ${scheduledAt}` : ''}: ${result.changes} row(s) affected`);
    break;
  }

  default:
    console.log('Commands: status, threads, next, kill <id>, reschedule <id> <time>, approve <id> [time]');
}

db.close();
