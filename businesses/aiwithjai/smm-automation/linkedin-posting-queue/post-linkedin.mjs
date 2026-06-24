#!/usr/bin/env node

import Database from 'better-sqlite3';
import { execSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'linkedin-post-queue.db');
const DRY_RUN = process.argv.includes('--dry-run');
const JSON_OUTPUT = process.argv.includes('--json');
const POST_ID = process.argv.find((a, i) => process.argv[i - 1] === '--post');
const PW = 'npx playwriter';

function newSession() {
  const out = execSync(`${PW} session new`, { encoding: 'utf-8', timeout: 30000 });
  const m = out.match(/Session (\d+) created/);
  if (!m) throw new Error('No session: ' + out);
  return +m[1];
}

function pw(s, code, ms = 30000) {
  const esc = code.replace(/'/g, "'\\''");
  return execSync(`${PW} -s ${s} -e '${esc}' --timeout ${ms}`, {
    encoding: 'utf-8', timeout: ms + 15000
  });
}

function logs(out) {
  return [...out.matchAll(/\[log\] (.+)/g)].map(m => m[1]);
}

function main() {
  const db = new Database(DB_PATH, { readonly: DRY_RUN });
  db.pragma('journal_mode = WAL');

  let posts;

  if (POST_ID) {
    posts = db.prepare(`SELECT * FROM posts WHERE id = ? AND status = 'scheduled'`).all(POST_ID);
  } else {
    const now = new Date().toISOString().replace('.000Z', '');
    posts = db.prepare(`
      SELECT * FROM posts
      WHERE status = 'scheduled'
        AND (scheduled_at IS NULL OR scheduled_at <= ?)
      ORDER BY scheduled_at ASC, id ASC
      LIMIT 1
    `).all(now);
  }

  if (posts.length === 0) {
    if (JSON_OUTPUT) {
      console.log(JSON.stringify({ status: 'empty', message: 'No posts ready to publish' }));
    } else {
      console.log('No LinkedIn posts ready to publish');
    }
    db.close();
    return;
  }

  const post = posts[0];
  console.log(`Publishing LinkedIn post ${post.id}: "${post.title}" (${[...post.body].length} chars)`);

  if (DRY_RUN) {
    console.log('[DRY RUN] Would publish:');
    console.log(`  Title: ${post.title}`);
    console.log(`  Body: ${post.body.substring(0, 100)}...`);
    db.close();
    return;
  }

  db.prepare(`UPDATE posts SET status = 'posting', updated_at = datetime('now') WHERE id = ?`).run(post.id);

  let s;
  try {
    s = newSession();
    console.log(`Session ${s}`);

    console.log('Loading LinkedIn article editor...');
    pw(s, `
await page.goto("https://www.linkedin.com/post/new", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(3000);
console.log("loaded: " + page.url());
`, 60000);

    console.log('Waiting for editor...');
    pw(s, `
await page.waitForTimeout(2000);
console.log("loaded: " + page.url());
`, 10000);

    if (post.title) {
      console.log('Filling title...');
      const escapedTitle = post.title.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      pw(s, `
const titleField = await page.$("textarea[placeholder=\"Title\"]");
if (titleField) {
  await titleField.click();
  await titleField.fill('${escapedTitle}');
  console.log("title filled");
} else {
  console.log("no title field");
}
`, 10000);
    }

    console.log('Typing post content...');
    const escapedBody = post.body.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');

    pw(s, `
const editor = await page.$('[role="textbox"][aria-label="Article editor content"], [role="textbox"], [contenteditable="true"]');
if (editor) {
  await editor.click();
  await page.waitForTimeout(300);
  const text = '${escapedBody}';
  await page.keyboard.type(text, { delay: 10 });
  await page.waitForTimeout(1000);
  console.log("typed content");
} else {
  throw new Error("Editor not found");
}
`, 30000);

    console.log('Clicking "Next" to proceed to publish...');
    const nextResult = logs(pw(s, `
const buttons = await page.$$("button");
let nextBtn = null;
for (const b of buttons) {
  const t = await b.textContent();
  if (t && t.trim() === "Next") { nextBtn = b; break; }
}
if (!nextBtn) throw new Error("Next button not found");
await nextBtn.click();
await page.waitForTimeout(3000);
console.log("clicked next");
`, 15000));

    console.log('Next result:', nextResult.join(', '));

    execSync('sleep 2');

    console.log('Clicking "Publish" / "Post" button...');
    const postResult = logs(pw(s, `
await page.waitForTimeout(2000);
const buttons = await page.$$("button");
let pubBtn = null;
for (const b of buttons) {
  const t = await b.textContent();
  const cls = await b.getAttribute("class") || "";
  if (t && (t.trim() === "Publish" || t.trim() === "Post" || t.trim() === "Done")) {
    pubBtn = b;
    break;
  }
}
if (!pubBtn) {
  console.log("buttons: " + (await Promise.all(buttons.map(b => b.textContent()))).map(t => t.trim()).filter(t => t.length < 30).join(", "));
  throw new Error("Publish button not found");
}
await pubBtn.click();
await page.waitForTimeout(3000);
console.log("clicked publish");
`, 15000));

    console.log('Post result:', postResult.join(', '));

    execSync('sleep 2');

    const verifyUrl = logs(pw(s, 'console.log(page.url());', 10000));
    const postedUrl = verifyUrl[0] || 'https://www.linkedin.com/feed/';

    db.prepare(`
      UPDATE posts SET status = 'posted', posted_at = datetime('now'), error = NULL
      WHERE id = ?
    `).run(post.id);

    const summary = `Posted LinkedIn article ${post.id}: "${post.title}"`;
    console.log(`\n${summary}`);

    if (JSON_OUTPUT) {
      console.log(`\n---JSON---\n${JSON.stringify({
        status: 'posted',
        postId: post.id,
        title: post.title,
        url: postedUrl,
      }, null, 2)}`);
    }

  } catch (err) {
    console.error(`FAILED: ${err.message}`);
    db.prepare(`UPDATE posts SET status = 'failed', error = ?, updated_at = datetime('now') WHERE id = ?`).run(err.message, post.id);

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
