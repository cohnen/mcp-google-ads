import Database from 'better-sqlite3';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getDbPath(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'medium-posting-queue', 'medium-post-queue.db');
}

function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node queue.mjs --brand <brand> <command> [options]');
    console.error('Example: node queue.mjs --brand aiwithjai drafts');
    process.exit(1);
  }

  const dbPath = getDbPath(brand);

  if (!existsSync(dbPath)) {
    console.error('No queue found for brand:', brand);
    process.exit(1);
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  const command = args.find((a, i) => !a.startsWith('--') && i !== brandIdx + 1);

  if (!command || command === 'help') {
    console.log(`
Usage: node queue.mjs --brand <brand> <command> [options]

Commands:
  drafts           List all articles
  next             Show next scheduled article
  kill <id>        Cancel an article
  reschedule <id> <datetime>  Move article to new time
  publish <id>     Publish article immediately (marks as ready)
    `);
    db.close();
    return;
  }

  if (command === 'drafts') {
    const rows = db.prepare(`
      SELECT id, title, char_count, status, scheduled_at, published_at, publish_status, error
      FROM posts
      ORDER BY
        CASE status
          WHEN 'published' THEN 3 WHEN 'publishing' THEN 2
          WHEN 'scheduled' THEN 1 ELSE 0
        END,
        scheduled_at ASC
    `).all();

    for (const row of rows) {
      const sched = row.scheduled_at ? ` | sched: ${row.scheduled_at}` : '';
      const published = row.published_at ? ` | published: ${row.published_at}` : '';
      const err = row.error ? ` | error: ${row.error.slice(0, 60)}` : '';
      const chars = row.char_count ? ` [${row.char_count}c]` : '';
      const pub = row.publish_status ? ` [${row.publish_status}]` : '';
      console.log(`#${row.id} [${row.status}] ${row.title}${chars}${pub}${sched}${published}${err}`);
    }

    if (rows.length === 0) console.log(`No articles in queue for [${brand}]`);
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
      console.log(`[${brand}] No upcoming articles scheduled`);
    }
  }

  if (command === 'kill') {
    const id = args.find((a, i) => args[i - 1] === 'kill' && !isNaN(parseInt(a)));
    if (!id) { console.error('Usage: node queue.mjs --brand <brand> kill <id>'); db.close(); return; }
    db.prepare(`UPDATE posts SET status = 'killed', updated_at = datetime('now') WHERE id = ?`).run(id);
    console.log(`[${brand}] Article #${id} killed`);
  }

  if (command === 'reschedule') {
    const id = args.find((a, i) => args[i - 1] === 'reschedule' && !isNaN(parseInt(a)));
    const dt = args.find((a, i) => args[i - 2] === 'reschedule' && a.includes('T'));
    if (!id || !dt) { console.error('Usage: node queue.mjs --brand <brand> reschedule <id> <YYYY-MM-DDTHH:MM>'); db.close(); return; }
    db.prepare(`UPDATE posts SET scheduled_at = ?, status = 'scheduled', updated_at = datetime('now') WHERE id = ?`).run(dt, id);
    console.log(`[${brand}] Article #${id} rescheduled to ${dt}`);
  }

  if (command === 'publish') {
    const id = args.find((a, i) => args[i - 1] === 'publish' && !isNaN(parseInt(a)));
    if (!id) { console.error('Usage: node queue.mjs --brand <brand> publish <id>'); db.close(); return; }
    db.prepare(`UPDATE posts SET scheduled_at = datetime('now'), status = 'scheduled', updated_at = datetime('now') WHERE id = ?`).run(id);
    console.log(`[${brand}] Article #${id} set for immediate publish`);
  }

  db.close();
}

main();
