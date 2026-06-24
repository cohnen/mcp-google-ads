#!/usr/bin/env node

import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

const QUEUES = [
  {
    name: 'X / Twitter',
    dbPath: join(__dirname, 'x-posting-queue', 'x-post-queue.db'),
    table: 'threads',
    previewCols: 'hook, angle',
    warnThreshold: 10,
    criticalThreshold: 5,
  },
  {
    name: 'LinkedIn',
    dbPath: join(__dirname, 'linkedin-posting-queue', 'linkedin-post-queue.db'),
    table: 'posts',
    previewCols: 'title, hook',
    warnThreshold: 5,
    criticalThreshold: 2,
  },
];

const JSON_MODE = process.argv.includes('--json');
const ALERT_MODE = process.argv.includes('--alert');

function checkQueue(q) {
  if (!existsSync(q.dbPath)) {
    return { name: q.name, status: 'MISSING', message: `DB not found at ${q.dbPath}`, metrics: {} };
  }

  const db = new Database(q.dbPath, { readonly: true });
  const table = q.table;
  const now = new Date().toISOString();

  const scheduled = db.prepare(`SELECT COUNT(*) as c FROM ${table} WHERE status = 'scheduled' AND scheduled_at > ?`).get(now)?.c || 0;
  const posted = db.prepare(`SELECT COUNT(*) as c FROM ${table} WHERE status = 'posted'`).get()?.c || 0;
  const failed = db.prepare(`SELECT COUNT(*) as c FROM ${table} WHERE status = 'failed'`).get()?.c || 0;
  const killed = db.prepare(`SELECT COUNT(*) as c FROM ${table} WHERE status = 'killed'`).get()?.c || 0;
  const draft = db.prepare(`SELECT COUNT(*) as c FROM ${table} WHERE status = 'draft'`).get()?.c || 0;

  const upcoming = db.prepare(`
    SELECT id, ${q.previewCols}, scheduled_at
    FROM ${table}
    WHERE status = 'scheduled' AND scheduled_at > ?
    ORDER BY scheduled_at ASC
    LIMIT 5
  `).all(now);

  const lastScheduled = db.prepare(`
    SELECT scheduled_at FROM ${table}
    WHERE status = 'scheduled' ORDER BY scheduled_at DESC LIMIT 1
  `).get();

  const lastPosted = db.prepare(`
    SELECT posted_at FROM ${table}
    WHERE status = 'posted' ORDER BY posted_at DESC LIMIT 1
  `).get();

  db.close();

  const queueEnds = scheduled > 0 ? (lastScheduled?.scheduled_at || 'unknown') : 'EMPTY';
  let level = 'OK';
  let msg = `${scheduled} scheduled`;

  if (scheduled === 0) {
    level = 'CRITICAL';
    msg = `Queue EMPTY. 0 scheduled.`;
  } else if (scheduled < q.criticalThreshold) {
    level = 'CRITICAL';
    msg = `Only ${scheduled} scheduled (critical < ${q.criticalThreshold}). Runs dry ~${queueEnds}`;
  } else if (scheduled < q.warnThreshold) {
    level = 'WARN';
    msg = `${scheduled} scheduled (warn < ${q.warnThreshold}). Runs dry ~${queueEnds}`;
  }

  return {
    name: q.name,
    status: level,
    message: msg,
    queue_ends: queueEnds,
    last_posted: lastPosted?.posted_at || 'never',
    metrics: { scheduled, posted, failed, killed, draft },
    upcoming: upcoming.map(t => ({
      id: t.id,
      preview: (t.hook || t.title || t.angle || '').substring(0, 80),
      scheduled_at: t.scheduled_at,
    })),
  };
}

function main() {
  const results = QUEUES.map(checkQueue);

  if (JSON_MODE) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  const date = new Date().toISOString().split('T')[0];
  const line = '─'.repeat(50);

  console.log(`\n${line}`);
  console.log(`  SOCIAL QUEUE MONITOR — ${date}`);
  console.log(`${line}`);

  let highestAlert = 0;

  for (const r of results) {
    const icon = r.status === 'OK' ? '✓' : r.status === 'WARN' ? '⚠' : r.status === 'CRITICAL' ? '✗' : '?';
    console.log(`\n  ${icon} ${r.name} — ${r.status}`);
    console.log(`    Scheduled: ${r.metrics.scheduled} | Posted: ${r.metrics.posted} | Failed: ${r.metrics.failed} | Killed: ${r.metrics.killed}${r.metrics.draft ? ` | Draft: ${r.metrics.draft}` : ''}`);
    console.log(`    Queue ends: ${r.queue_ends} | Last post: ${r.last_posted}`);
    console.log(`    ${r.message}`);

    if (r.upcoming.length > 0) {
      console.log(`    Upcoming:`);
      for (const t of r.upcoming) {
        console.log(`      #${t.id} ${t.scheduled_at} — ${t.preview}`);
      }
    }

    if (r.status === 'CRITICAL') highestAlert = 2;
    else if (r.status === 'WARN' && highestAlert < 1) highestAlert = 1;
  }

  console.log(`\n${line}\n`);

  if (ALERT_MODE) {
    const alerts = results.filter(r => r.status !== 'OK');
    if (alerts.length > 0) {
      console.error(alerts.map(r => `[${r.status}] ${r.name}: ${r.message}`).join('\n'));
    }
    process.exit(highestAlert);
  }
}

main();
