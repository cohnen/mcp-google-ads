#!/usr/bin/env node

import { execFileSync } from 'child_process';
import Database from 'better-sqlite3';
import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getBrandDb(brand) {
  const paths = [
    join(__dirname, '..', brand, 'smm-automation', 'medium-posting-queue', 'medium-post-queue.db'),
    join(__dirname, 'medium-post-queue.db'),
  ];
  for (const p of paths) {
    if (existsSync(p) && readFileSync(p).length > 0) return p;
  }
  return null;
}

function pw(code) {
  const sessionId = process.env.PW_SESSION || '1';
  return execFileSync('bunx', ['playwriter', '-s', sessionId, '--timeout', '120000', '-e', code], {
    encoding: 'utf-8',
    timeout: 300000,
  });
}

function parseLogs(output) {
  return output.trim().split('\n')
    .filter(l => l.includes('[log]'))
    .map(l => l.replace(/.*\[log\]\s*/, ''))
    .join('\n');
}

function publishArticle(article) {
  const paragraphs = article.body.split('\n').filter(l => l.trim());

  const title = article.title;
  const bodyJson = JSON.stringify(paragraphs);
  const tagsJson = article.tags || '[]';

  const output = pw(`
    // Step 1: Navigate to Medium editor
    state.page = await context.newPage();
    await state.page.goto("https://medium.com/new-story", { waitUntil: "domcontentloaded" });
    await new Promise(r => setTimeout(r, 8000));
    console.log("step1: page loaded " + state.page.url());

    // Step 2: Trigger draft creation — select title area and use keyboard.insertText
    // CRITICAL: page.fill() and page.keyboard.type() do NOT register with Draft.js.
    // Only keyboard.insertText() triggers Draft.js content change handlers.
    await state.page.evaluate(() => {
      const el = document.querySelector('[data-testid="editorTitleParagraph"]');
      if (el) {
        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
    await state.page.keyboard.insertText(${JSON.stringify(title)});
    await new Promise(r => setTimeout(r, 2000));

    const titleResult = await state.page.evaluate(() => document.querySelector('[data-testid="editorTitleParagraph"]')?.textContent);
    console.log("step2: title = " + titleResult);
    if (titleResult !== ${JSON.stringify(title)}) {
      throw new Error("Title verification failed: got [" + titleResult + "]");
    }

    // Step 3: Insert body paragraphs one by one via keyboard.insertText + Enter
    // Each insertText+Enter creates a new Draft.js block
    await state.page.evaluate(() => {
      const bodyEl = document.querySelector('[data-testid="editorParagraphText"]');
      if (bodyEl) {
        bodyEl.focus();
        const range = document.createRange();
        range.selectNodeContents(bodyEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });

    const paragraphs = ${bodyJson};
    for (let i = 0; i < paragraphs.length; i++) {
      await state.page.keyboard.insertText(paragraphs[i]);
      if (i < paragraphs.length - 1) {
        await state.page.keyboard.press("Enter");
        await new Promise(r => setTimeout(r, 300));
      }
    }
    await new Promise(r => setTimeout(r, 2000));

    const bodyResult = await state.page.evaluate(() => {
      const allP = document.querySelectorAll('section .graf--p');
      const texts = [];
      allP.forEach(p => { if (p.textContent.trim()) texts.push(p.textContent.trim()); });
      return texts.length + " paragraphs: " + texts.map(t => t.slice(0, 40)).join(" | ");
    });
    console.log("step3: body = " + bodyResult);

    // Wait for Medium auto-save to create draft
    await new Promise(r => setTimeout(r, 8000));
    console.log("step3b: url = " + state.page.url());

    // Step 4: Add tags
    const tags = ${tagsJson};
    if (tags.length > 0) {
      const tagBtnClicked = await state.page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const tagBtn = btns.find(b => b.textContent.trim().toLowerCase().includes('tag'));
        if (tagBtn) { tagBtn.click(); return true; }
        return false;
      });
      console.log("step4: tag button clicked = " + tagBtnClicked);
      if (tagBtnClicked) {
        await new Promise(r => setTimeout(r, 1000));
        for (const tag of tags) {
          await state.page.evaluate((t) => {
            const input = document.querySelector('input[placeholder*="tag" i], input[placeholder*="Tag"]');
            if (input) {
              input.focus();
              document.execCommand("insertText", false, t);
            }
          }, tag);
          await state.page.keyboard.press("Enter");
          await new Promise(r => setTimeout(r, 500));
        }
        console.log("step4: tags added = " + tags.join(", "));
      }
    }

    // Step 5: Click toolbar Publish button via dispatchEvent
    await state.page.evaluate(() => {
      const btn = document.querySelector('.js-publishButton');
      if (btn) {
        btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        btn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
    await new Promise(r => setTimeout(r, 5000));
    console.log("step5: toolbar publish clicked, url = " + state.page.url());

    // Step 6: Click "Publish" (not Submit) in the pre-publish dialog
    const publishClicked = await state.page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button')).filter(b => b.offsetParent !== null);
      const pub = btns.find(b => b.textContent.trim() === 'Publish' && !b.classList.contains('js-publishButton'));
      if (pub) {
        pub.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        pub.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        pub.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return 'Publish';
      }
      return null;
    });
    console.log("step6: publish clicked = " + publishClicked);
    if (!publishClicked) throw new Error("Publish button not found in dialog");
    await new Promise(r => setTimeout(r, 10000));
    console.log("step6: url = " + state.page.url());

    // Step 7: Verify published URL
    const finalUrl = state.page.url();
    if (!finalUrl.includes('/p/') && !finalUrl.includes('/@')) {
      throw new Error("Publish verification failed: unexpected URL " + finalUrl);
    }
    console.log("step7: DONE url = " + finalUrl);
  `);

  const logs = parseLogs(output);
  console.log('  ' + logs.split('\n').join('\n  '));

  const urlMatch = logs.match(/DONE url = (.+)/);
  if (!urlMatch) throw new Error('Publish did not complete. Logs:\n' + logs);

  return urlMatch[1].trim();
}

function main() {
  const args = process.argv.slice(2);
  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;
  const draftId = args.find((a, i) => args[i - 1] === '--draft');

  if (!brand) {
    console.error('Usage: node publish-medium-playwriter.mjs --brand <brand> [--draft <id>]');
    process.exit(1);
  }

  const dbPath = getBrandDb(brand);
  if (!dbPath) {
    console.error(`No queue DB for brand "${brand}"`);
    process.exit(1);
  }

  const db = new Database(dbPath);

  const now = new Date().toISOString();
  const article = draftId
    ? db.prepare(`SELECT * FROM posts WHERE id = ? AND status IN ('scheduled', 'draft', 'failed')`).get(draftId)
    : db.prepare(`
        SELECT * FROM posts
        WHERE status = 'scheduled'
          AND (scheduled_at IS NULL OR scheduled_at <= ?)
        ORDER BY scheduled_at ASC, id ASC
        LIMIT 1
      `).get(now);

  if (!article) {
    console.log(`[${brand}] No articles ready to publish`);
    db.close();
    process.exit(0);
  }

  const lines = article.body.split('\n').filter(l => l.trim()).length;
  console.log(`Publishing: #${article.id} "${article.title}" (${article.body.length} chars, ${lines} paragraphs)`);
  db.prepare(`UPDATE posts SET status = 'publishing', updated_at = datetime('now') WHERE id = ?`).run(article.id);

  try {
    const mediumUrl = publishArticle(article);
    db.prepare(`
      UPDATE posts SET status = 'published', published_at = datetime('now'), medium_url = ?, error = NULL, updated_at = datetime('now') WHERE id = ?
    `).run(mediumUrl, article.id);
    console.log(`\n✓ Article #${article.id} published to Medium: ${mediumUrl}`);
  } catch (e) {
    const err = (e.message || String(e)).slice(0, 500);
    db.prepare(`UPDATE posts SET status = 'failed', error = ?, updated_at = datetime('now') WHERE id = ?`).run(err, article.id);
    console.error(`\n✗ Failed: ${err}`);
    process.exit(1);
  }

  db.close();
}

main();
