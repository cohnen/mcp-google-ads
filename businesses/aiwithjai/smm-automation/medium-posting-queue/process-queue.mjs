#!/usr/bin/env node

import Database from 'better-sqlite3';
import { execSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'medium-post-queue.db');
const JSON_OUTPUT = process.argv.includes('--json');

function main() {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const now = new Date().toISOString().replace('.000Z', '');
  const posts = db.prepare(`
    SELECT * FROM posts
    WHERE status = 'scheduled'
      AND (scheduled_at IS NULL OR scheduled_at <= ?)
    ORDER BY scheduled_at ASC, id ASC
    LIMIT 1
  `).all(now);

  if (posts.length === 0) {
    if (JSON_OUTPUT) {
      console.log(JSON.stringify({ status: 'empty', message: 'No Medium posts ready to publish' }));
    } else {
      console.log('No Medium posts ready to publish');
    }
    db.close();
    return;
  }

  const post = posts[0];
  console.log(`Publishing Medium post ${post.id}: "${post.title}"`);

  const publishScript = join(__dirname, 'publish-medium-clipboard.mjs');

  try {
    const result = execSync(`node "${publishScript}" ${post.id}`, {
      encoding: 'utf-8',
      timeout: 120000,
      cwd: __dirname,
    });
    console.log(result);

    if (JSON_OUTPUT) {
      const updatedPost = db.prepare('SELECT * FROM posts WHERE id = ?').get(post.id);
      console.log(`\n---JSON---\n${JSON.stringify({
        status: updatedPost.status,
        postId: post.id,
        title: post.title,
        mediumUrl: updatedPost.medium_url,
      }, null, 2)}`);
    }
  } catch (err) {
    console.error(`FAILED: ${err.message}`);

    if (JSON_OUTPUT) {
      console.log(`\n---JSON---\n${JSON.stringify({
        status: 'failed',
        postId: post.id,
        error: err.message,
      }, null, 2)}`);
    }
  }

  db.close();
}

main();
