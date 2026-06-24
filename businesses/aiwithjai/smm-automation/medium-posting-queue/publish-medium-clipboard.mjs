#!/usr/bin/env node

import Database from 'better-sqlite3';
import { execSync } from 'child_process';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'medium-post-queue.db');
const PW = 'bunx playwriter';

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

function bodyToHtml(title, body) {
  const ps = body.split(/\n\n+/).map(p => p.trim()).filter(Boolean);
  return `<h2>${title}</h2>` + ps.map(p => `<p>${p.split('\n').join('<br>')}</p>`).join('');
}

async function publishPost(postId) {
  const db = new Database(DB_PATH);
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);
  if (!post) { console.error(`Post ${postId} not found`); db.close(); return false; }

  console.log(`\n=== Publishing #${postId}: "${post.title}" ===`);
  const html = bodyToHtml(post.title, post.body);
  const htmlFile = `/tmp/medium-post-${postId}.html`;
  writeFileSync(htmlFile, html, 'utf-8');

  let s;
  try {
    s = newSession();
    console.log(`Session ${s}`);

    // 1. Load new-story page
    console.log('Loading new-story...');
    pw(s, `
await page.goto("https://medium.com/new-story", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForSelector("[role=\\"textbox\\"]", { timeout: 15000 });
console.log("loaded");
`, 60000);

    // 2. Paste content via ClipboardEvent
    console.log('Pasting content...');
    pw(s, `
const fs = require("fs");
const html = fs.readFileSync("${htmlFile}", "utf-8");
await page.evaluate((h) => {
  const editor = document.querySelector("[role=\\"textbox\\"]");
  editor.focus();
  const plain = h.replace(/<[^>]+>/g, "").trim();
  const dt = new DataTransfer();
  dt.setData("text/html", h);
  dt.setData("text/plain", plain);
  editor.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: dt }));
}, html);
console.log("pasted");
`, 15000);

    // 3. Wait for auto-save redirect to /p/{id}/edit
    console.log('Waiting for auto-save...');
    pw(s, 'await page.waitForTimeout(6000);', 15000);
    
    const urlOut = logs(pw(s, 'console.log(page.url());', 10000));
    const editUrl = urlOut[0] || '';
    const idMatch = editUrl.match(/\/p\/([a-f0-9]+)\/edit/);
    if (!idMatch) throw new Error('Auto-save did not redirect to edit page. URL: ' + editUrl);
    const mediumId = idMatch[1];
    console.log(`Draft saved: ${mediumId}`);

    // 4. Verify content persisted (reload the page)
    console.log('Verifying content...');
    pw(s, `
await page.reload({ waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(4000);
`, 60000);

    const verifyOut = logs(pw(s, `
const state = await page.evaluate(() => {
  const editor = document.querySelector("[role=\\"textbox\\"]");
  return { text: editor?.textContent?.substring(0, 150) || "EMPTY" };
});
console.log(JSON.stringify(state));
`, 15000));
    console.log('Content:', verifyOut.join(' '));

    if (verifyOut.some(l => l.includes('EMPTY'))) {
      throw new Error('Content not persisted after reload');
    }

    // 5. Publish via GraphQL setPostPublished
    console.log('Publishing via GraphQL...');
    const pubOut = logs(pw(s, `
const result = await page.evaluate(async () => {
  const resp = await fetch("https://medium.com/_/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      query: "mutation SetPublished($input: SetPostPublishedInput!) { setPostPublished(input: $input) { ... on MutationSuccess { success } } }",
      variables: { input: { postId: "${mediumId}" } }
    })
  });
  return await resp.json();
});
console.log(JSON.stringify(result));
`, 15000));
    console.log('Publish result:', pubOut.join(' '));

    if (!pubOut.some(l => l.includes('"success":true'))) {
      throw new Error('Publish mutation did not return success');
    }

    // 6. Verify published article
    console.log('Verifying published article...');
    const verifyPub = logs(pw(s, `
await page.goto("https://medium.com/p/${mediumId}", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(3000);
const state = await page.evaluate(() => {
  const h1 = document.querySelector("h1");
  const article = document.querySelector("article");
  return {
    h1: h1?.textContent?.substring(0, 100) || "NONE",
    articlePreview: article?.textContent?.substring(0, 300) || "NONE",
    url: window.location.href
  };
});
console.log(JSON.stringify(state));
`, 30000));

    const h1Match = verifyPub.find(l => l.includes('"h1":'));
    const urlMatch = verifyPub.find(l => l.includes('"url":'));
    const verified = h1Match && h1Match.includes(post.title.substring(0, 30));
    
    let finalUrl = `https://medium.com/p/${mediumId}`;
    if (urlMatch) {
      const um = urlMatch.match(/"url":\s*"([^"]+)"/);
      if (um) finalUrl = um[1];
    }

    // Update DB
    db.prepare(`
      UPDATE posts SET status = 'published', medium_url = ?, published_at = datetime('now'), error = NULL
      WHERE id = ?
    `).run(finalUrl, postId);

    console.log(`\n=== ${verified ? 'PUBLISHED & VERIFIED' : 'PUBLISHED'} ===`);
    console.log(`URL: ${finalUrl}`);
    db.close();
    return true;

  } catch (err) {
    console.error(`\nFAILED: ${err.message}`);
    db.prepare(`UPDATE posts SET status = 'failed', error = ? WHERE id = ?`).run(err.message, postId);
    db.close();
    return false;
  }
}

const postId = parseInt(process.argv[2]);
if (!postId) { console.error('Usage: node publish-medium-clipboard.mjs <post-id>'); process.exit(1); }
const ok = await publishPost(postId);
process.exit(ok ? 0 : 1);
