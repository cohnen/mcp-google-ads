import Database from 'better-sqlite3';
import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DRY_RUN = process.argv.includes('--dry-run');
const LINKEDIN_MAX_CHARS = 3000;

function getDbPath(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'linkedin-posting-queue', 'linkedin-post-queue.db');
}

function getThreadsDir(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'linkedin-posting-queue', 'threads');
}

function sleep(ms) {
  if (ms <= 0) return;
  execSync(`python3 -c "import time; time.sleep(${ms / 1000})"`, { stdio: 'ignore', timeout: Math.ceil(ms / 1000) + 5 });
}

function formatForLinkedIn(body) {
  return body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^###+\s+/gm, '')
    .replace(/^#+\s+/gm, '')
    .replace(/\|.*\|/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .trim();
}

function previewPost(post, brand) {
  const formatted = formatForLinkedIn(post.body);
  const charCount = [...formatted].length;
  const images = JSON.parse(post.images || '[]');
  const overLimit = charCount > LINKEDIN_MAX_CHARS;
  const truncated = overLimit ? [...formatted].slice(0, LINKEDIN_MAX_CHARS).join('') : formatted;

  console.log('\n' + '='.repeat(50));
  console.log(`[${brand}] Post #${post.id}: "${post.title}"`);
  console.log('='.repeat(50));
  console.log('');
  console.log(truncated);
  console.log('');

  if (overLimit) {
    console.log(`⚠️ ${charCount} chars — truncated to ${LINKEDIN_MAX_CHARS}`);
  } else {
    console.log(`✓ ${charCount} chars`);
  }

  if (images.length > 0) {
    console.log(`\nImages (${images.length}):`);
    for (const img of images) {
      const resolved = img.startsWith('/') ? img : join(getThreadsDir(brand), img);
      console.log(`   ${img} ${existsSync(resolved) ? '✓' : '⚠️ NOT FOUND'}`);
    }
  }

  return truncated;
}

function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;
  const postId = args.find((a, i) => args[i - 1] === '--post');

  if (!brand) {
    console.error('Usage: node post-linkedin.mjs --brand <brand> [--post <id>] [--dry-run]');
    process.exit(1);
  }

  const dbPath = getDbPath(brand);
  if (!existsSync(dbPath)) {
    console.error(`No queue for brand "${brand}"`);
    process.exit(1);
  }

  const db = new Database(dbPath);

  let post;
  if (postId) {
    post = db.prepare(`SELECT * FROM posts WHERE id = ? AND status = 'scheduled'`).get(postId);
  } else {
    const now = new Date().toISOString();
    post = db.prepare(`
      SELECT * FROM posts
      WHERE status = 'scheduled'
        AND (scheduled_at IS NULL OR scheduled_at <= ?)
      ORDER BY scheduled_at ASC, id ASC
      LIMIT 1
    `).get(now);
  }

  if (!post) {
    console.log(`[${brand}] No posts ready to post`);
    db.close();
    process.exit(1);
  }

  const content = previewPost(post, brand);
  console.log('\n' + '='.repeat(50));

  if (DRY_RUN) {
    console.log(`\n[Dry run — no post submitted for ${brand}]`);
    db.close();
    process.exit(0);
  }

  db.prepare(`UPDATE posts SET status = 'posting', updated_at = datetime('now') WHERE id = ?`).run(post.id);

  try {
    const sessionName = `linkedin-${brand}-${post.id}`;
    let sessionId = sessionName;
    try {
      execSync(`bunx playwriter@latest session reset ${sessionName}`, { stdio: 'pipe', timeout: 15000 });
    } catch {
      const out = execSync(`bunx playwriter@latest session new`, { encoding: 'utf8', timeout: 30000 });
      const match = out.match(/Session (\S+) created/);
      if (!match) throw new Error('Failed to create playwriter session: ' + out);
      sessionId = match[1];
    }

    const escapedContent = content
      .replace(/\\/g, '\\\\')
      .replace(/`/g, '\\`')
      .replace(/\$/g, '\\$');

    const js = `
      state.page = context.pages()[0] || await context.newPage();
      const url = state.page.url();
      if (!url.includes('linkedin.com')) {
        await state.page.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      }
      await state.page.waitForTimeout(3000);

      const overlay = await state.page.locator('div#interop-outlet [aria-label="Dismiss"], div#interop-outlet button:has-text("Dismiss"), button.artdeco-modal__dismiss').first();
      if (await overlay.isVisible({ timeout: 2000 }).catch(() => false)) {
        await overlay.click();
        await state.page.waitForTimeout(1000);
      }

      const startPost = await state.page.locator('button:has-text("Start a post"), div[role="button"]:has-text("Start a post"), div[aria-label*="Start a post"]').first();
      if (await startPost.isVisible({ timeout: 5000 }).catch(() => false)) {
        await startPost.click({ force: true });
        await state.page.waitForTimeout(3000);
      }

      const editor = await state.page.locator('div[role="textbox"][aria-label*="post"], div[contenteditable="true"]').first();
      await editor.waitFor({ state: 'visible', timeout: 10000 });
      await editor.click();
      await state.page.keyboard.type(\`${escapedContent}\`, { delay: 5 });
      await state.page.waitForTimeout(2000);

      const postBtn = await state.page.locator('button:has-text("Post")').last();
      await postBtn.waitFor({ state: 'visible', timeout: 10000 });
      await postBtn.click({ force: true });
      await state.page.waitForTimeout(3000);
      console.log('LinkedIn post submitted');
    `;

    execSync(`bunx playwriter@latest -s ${sessionId} --timeout 120000 -e '${js.replace(/'/g, "'\\''")}'`,
      { stdio: 'pipe', timeout: 180000 });

    db.prepare(`UPDATE posts SET status = 'posted', posted_at = datetime('now'), error = NULL, updated_at = datetime('now') WHERE id = ?`).run(post.id);
    console.log(`✓ [${brand}] Post #${post.id} "${post.title}" submitted`);
  } catch (e) {
    const err = e.stderr?.toString()?.slice(0, 500) || e.message?.slice(0, 500) || 'Unknown error';
    db.prepare(`UPDATE posts SET status = 'failed', error = ?, updated_at = datetime('now') WHERE id = ?`).run(err, post.id);
    console.error(`✗ [${brand}] Post #${post.id} failed: ${err}`);
    console.error('\nManual posting instructions:');
    console.error(`1. Open LinkedIn feed`);
    console.error(`2. Click "Start a post"`);
    console.error(`3. Paste this content:`);
    console.error(content.slice(0, 500) + '...');
    process.exit(1);
  }

  db.close();
}

main();
