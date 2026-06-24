import Database from 'better-sqlite3';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getDbPath(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'linkedin-posting-queue', 'linkedin-post-queue.db');
}

function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node queue.mjs --brand <brand> <command> [options]');
    console.error('Example: node queue.mjs --brand aiwithjai threads');
    process.exit(1);
  }

  const dbPath = getDbPath(brand);

  if (!existsSync(dbPath)) {
    console.error('No queue found for brand:', brand);
    console.error('Enqueue a post first: node enqueue.mjs --brand', brand, 'threads/my-post.md');
    process.exit(1);
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  const command = args.find((a, i) => !a.startsWith('--') && i !== brandIdx + 1);

  if (!command || command === 'help') {
    console.log(`
Usage: node queue.mjs --brand <brand> <command> [options]

Commands:
  threads          List all posts
  next             Show next scheduled post
  kill <id>        Cancel a post
  reschedule <id> <datetime>  Move post to new time
  post <id>        Set post for immediate posting
    `);
    db.close();
    return;
  }

  if (command === 'threads') {
    const rows = db.prepare(`
      SELECT id, title, char_count, status, scheduled_at, posted_at, error
      FROM posts
      ORDER BY
        CASE status
          WHEN 'posted' THEN 3 WHEN 'posting' THEN 2
          WHEN 'scheduled' THEN 1 ELSE 0
        END,
        scheduled_at ASC
    `).all();

    for (const row of rows) {
      const sched = row.scheduled_at ? ` | sched: ${row.scheduled_at}` : '';
      const posted = row.posted_at ? ` | posted: ${row.posted_at}` : '';
      const err = row.error ? ` | error: ${row.error.slice(0, 60)}` : '';
      const chars = row.char_count ? ` [${row.char_count}c]` : '';
      console.log(`#${row.id} [${row.status}] ${row.title}${chars}${sched}${posted}${err}`);
    }

    if (rows.length === 0) console.log(`No posts in queue for [${brand}]`);
  }

  if (command === 'next') {
    const now = new Date().toISOString();
    const row = db.prepare(`
      SELECT id, title, hook, char_count, status, scheduled_at
      FROM posts
      WHERE status = 'scheduled'
        AND (scheduled_at IS NULL OR scheduled_at >= ?)
      ORDER BY scheduled_at ASC
      LIMIT 1
    `).get(now);

    if (row) {
      console.log(`[${brand}] Next: #${row.id} "${row.title}" (${row.char_count || '?'}c)${row.scheduled_at ? ` @ ${row.scheduled_at}` : ''}`);
    } else {
      console.log(`[${brand}] No upcoming posts scheduled`);
    }
  }

  if (command === 'kill') {
    const id = args.find((a, i) => args[i - 1] === 'kill' && !isNaN(parseInt(a)));
    if (!id) { console.error('Usage: node queue.mjs --brand <brand> kill <id>'); db.close(); return; }
    db.prepare(`UPDATE posts SET status = 'killed', updated_at = datetime('now') WHERE id = ?`).run(id);
    console.log(`[${brand}] Post #${id} killed`);
  }

  if (command === 'reschedule') {
    const id = args.find((a, i) => args[i - 1] === 'reschedule' && !isNaN(parseInt(a)));
    const dt = args.find((a, i) => args[i - 2] === 'reschedule' && a.includes('T'));
    if (!id || !dt) { console.error('Usage: node queue.mjs --brand <brand> reschedule <id> <YYYY-MM-DDTHH:MM>'); db.close(); return; }
    db.prepare(`UPDATE posts SET scheduled_at = ?, status = 'scheduled', updated_at = datetime('now') WHERE id = ?`).run(dt, id);
    console.log(`[${brand}] Post #${id} rescheduled to ${dt}`);
  }

  if (command === 'post') {
    const id = args.find((a, i) => args[i - 1] === 'post' && !isNaN(parseInt(a)));
    if (!id) { console.error('Usage: node queue.mjs --brand <brand> post <id>'); db.close(); return; }
    db.prepare(`UPDATE posts SET scheduled_at = datetime('now'), status = 'scheduled', updated_at = datetime('now') WHERE id = ?`).run(id);
    console.log(`[${brand}] Post #${id} set for immediate posting`);
  }

  db.close();
}

main();
