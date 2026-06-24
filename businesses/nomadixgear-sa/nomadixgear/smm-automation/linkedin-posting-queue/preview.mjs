import Database from 'better-sqlite3';
import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LINKEDIN_MAX_CHARS = 3000;

function getBrandDir(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'linkedin-posting-queue');
}

function getDbPath(brand) {
  return join(getBrandDir(brand), 'linkedin-post-queue.db');
}

function stripUnsupported(md) {
  return md
    .replace(/```[\s\S]*?```/g, '[code block removed]')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^###+\s+/gm, '')
    .replace(/^#+\s+/gm, '')
    .replace(/\|.*\|/g, '[table removed]')
    .replace(/^[-*+]\s+/gm, '• ')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .trim();
}

function loadBrandContext(brand) {
  const evergreenPath = join(__dirname, '..', brand, 'evergreen.md');
  if (existsSync(evergreenPath)) {
    const content = readFileSync(evergreenPath, 'utf8');
    const lines = content.split('\n').slice(0, 5);
    return `Brand: ${brand}\nEvergreen: ${lines.join('; ').slice(0, 200)}`;
  }
  return `Brand: ${brand}`;
}

function formatPreview(post, brand) {
  const lines = [];
  lines.push('═'.repeat(50));
  lines.push(`[${brand}] PREVIEW — Post #${post.id}: "${post.title}"`);
  lines.push('═'.repeat(50));
  lines.push('');

  const formatted = stripUnsupported(post.body);
  const charCount = [...formatted].length;

  lines.push(formatted);
  lines.push('');

  if (charCount > LINKEDIN_MAX_CHARS) {
    lines.push(`⚠️ WARNING: ${charCount}/${LINKEDIN_MAX_CHARS} chars — EXCEEDS limit by ${charCount - LINKEDIN_MAX_CHARS}`);
  } else {
    lines.push(`✓ ${charCount}/${LINKEDIN_MAX_CHARS} chars`);
  }

  const images = JSON.parse(post.images || '[]');
  if (images.length > 0) {
    lines.push(`\nImages (${images.length}):`);
    for (const img of images) {
      const resolved = img.startsWith('/') ? img : join(getBrandDir(brand), 'threads', img);
      lines.push(`  • ${img} ${existsSync(resolved) ? '✓ found' : '⚠️ NOT FOUND'}`);
    }
  } else {
    lines.push('\nImages: none');
  }

  lines.push(`\nBrand context: ${loadBrandContext(brand)}`);
  lines.push('');
  lines.push('═'.repeat(50));

  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node preview.mjs --brand <brand> [post-id]');
    console.error('Example: node preview.mjs --brand aiwithjai');
    console.error('         node preview.mjs --brand aiwithjai 1');
    process.exit(1);
  }

  const postId = args.find(a => !isNaN(parseInt(a)) && !a.startsWith('--'));
  const dbPath = getDbPath(brand);

  if (!existsSync(dbPath)) {
    console.error(`No queue for brand "${brand}". Enqueue a post first.`);
    console.error(`  node enqueue.mjs --brand ${brand} threads/my-post.md`);
    process.exit(1);
  }

  const db = new Database(dbPath);

  let posts;
  if (postId) {
    posts = db.prepare('SELECT * FROM posts WHERE id = ?').all(postId);
  } else {
    posts = db.prepare(`
      SELECT * FROM posts
      WHERE status IN ('scheduled', 'draft')
      ORDER BY scheduled_at ASC, id ASC
      LIMIT 5
    `).all();
  }

  if (posts.length === 0) {
    console.log(`[${brand}] No posts to preview`);
    db.close();
    return;
  }

  for (const post of posts) {
    console.log(formatPreview(post, brand));
  }

  db.close();
}

main();
