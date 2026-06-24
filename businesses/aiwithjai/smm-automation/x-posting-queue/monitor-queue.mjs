#!/usr/bin/env node
/**
 * Queue Monitor — Check X posting queue depth and alert if low
 *
 * Usage:
 *   node monitor-queue.mjs              # check depth and print status
 *   node monitor-queue.mjs --alert      # print alert if below thresholds
 *   node monitor-queue.mjs --json       # JSON output for cron consumption
 */

import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'x-post-queue.db');
const WARN_THRESHOLD = 10;
const CRITICAL_THRESHOLD = 5;

function formatDate(d) {
  return d.toISOString().split('T')[0];
}

function main() {
  const args = process.argv.slice(2);
  const alertMode = args.includes('--alert');
  const jsonMode = args.includes('--json');

  if (!existsSync(DB_PATH)) {
    console.error('ERROR: Queue DB not found at', DB_PATH);
    process.exit(1);
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const now = new Date().toISOString();

  // Get schedule counts
  const scheduled = db.prepare(`
    SELECT COUNT(*) as count FROM threads
    WHERE status = 'scheduled' AND scheduled_at > ?
  `).get(now);

  const totalPosted = db.prepare("SELECT COUNT(*) as count FROM threads WHERE status = 'posted'").get();
  const totalFailed = db.prepare("SELECT COUNT(*) as count FROM threads WHERE status = 'failed'").get();
  const totalKilled = db.prepare("SELECT COUNT(*) as count FROM threads WHERE status = 'killed'").get();

  // Get next 5 scheduled threads
  const upcoming = db.prepare(`
    SELECT id, hook, angle, scheduled_at
    FROM threads
    WHERE status = 'scheduled' AND scheduled_at > ?
    ORDER BY scheduled_at ASC
    LIMIT 5
  `).all(now);

  // Get last posted thread
  const lastPosted = db.prepare(`
    SELECT id, hook, scheduled_at, posted_at
    FROM threads
    WHERE status = 'posted'
    ORDER BY posted_at DESC
    LIMIT 1
  `).get();

  // Get last scheduled time
  const lastScheduled = db.prepare(`
    SELECT scheduled_at FROM threads
    WHERE status = 'scheduled'
    ORDER BY scheduled_at DESC
    LIMIT 1
  `).get();

  const scheduledCount = scheduled?.count || 0;
  const lastScheduledDate = lastScheduled?.scheduled_at || 'none';
  const queueEnds = scheduledCount > 0 ? lastScheduledDate : 'TODAY';

  // Determine status
  let status = 'OK';
  let message = `${scheduledCount} threads scheduled`;

  if (scheduledCount === 0) {
    status = 'CRITICAL';
    message = 'QUEUE EMPTY. No threads scheduled.';
  } else if (scheduledCount < CRITICAL_THRESHOLD) {
    status = 'CRITICAL';
    message = `Only ${scheduledCount} threads scheduled. Below critical threshold (${CRITICAL_THRESHOLD}). Queue ends approximately ${queueEnds}.`;
  } else if (scheduledCount < WARN_THRESHOLD) {
    status = 'WARN';
    message = `Only ${scheduledCount} threads scheduled. Below warning threshold (${WARN_THRESHOLD}). Queue ends approximately ${queueEnds}.`;
  }

  if (jsonMode) {
    const result = {
      status,
      message,
      metrics: {
        scheduled: scheduledCount,
        posted: totalPosted?.count || 0,
        failed: totalFailed?.count || 0,
        killed: totalKilled?.count || 0,
      },
      queue_ends: queueEnds,
      last_posted: lastPosted?.posted_at || 'never',
      thresholds: {
        warning: WARN_THRESHOLD,
        critical: CRITICAL_THRESHOLD,
      },
      upcoming: upcoming.map(t => ({
        id: t.id,
        hook: (t.hook || t.angle || '').substring(0, 80),
        scheduled_at: t.scheduled_at,
      })),
    };
    console.log(JSON.stringify(result, null, 2));
    db.close();
    return;
  }

  // Output
  const line = '─'.repeat(50);
  console.log(`\n${line}`);
  console.log(`  QUEUE MONITOR — ${formatDate(new Date())}`);
  console.log(`${line}`);
  console.log(`  Status:     ${status}`);
  console.log(`  Scheduled:  ${scheduledCount}`);
  console.log(`  Posted:     ${totalPosted?.count || 0}`);
  console.log(`  Failed:     ${totalFailed?.count || 0}`);
  console.log(`  Killed:     ${totalKilled?.count || 0}`);
  console.log(`  Queue ends: ${queueEnds}`);
  console.log(`  Last post:  ${lastPosted?.posted_at || 'never'}`);
  console.log(`${line}`);

  if (upcoming.length > 0) {
    console.log(`\n  Upcoming:`);
    for (const t of upcoming) {
      console.log(`    #${t.id} ${t.scheduled_at} — ${(t.hook || t.angle || '').substring(0, 70)}`);
    }
  }

  console.log(`\n  ${message}`);
  console.log(`${line}\n`);

  // Alert mode: exit with specific code for cron
  if (alertMode) {
    if (status === 'CRITICAL') {
      console.error(`[ALERT] ${message}`);
      process.exit(2);
    }
    if (status === 'WARN') {
      console.error(`[WARN] ${message}`);
      process.exit(1);
    }
  }

  db.close();
}

main();
