import Database from 'better-sqlite3';
import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MEDIUM_MAX_CHARS = 15000;

function getBrandDir(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'medium-posting-queue');
}

function getDbPath(brand) {
  return join(getBrandDir(brand), 'medium-post-queue.db');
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

function formatPreview(article, brand) {
  const lines = [];
  lines.push('═'.repeat(50));
  lines.push(`[${brand}] PREVIEW — Article #${article.id}: "${article.title}"`);
  lines.push('═'.repeat(50));
  lines.push('');

  const body = article.body;
  const charCount = [...body].length;
  const wordCount = body.split(/\s+/).filter(Boolean).length;
  const tags = JSON.parse(article.tags || '[]');
  const status = article.publish_status || 'unlisted';

  lines.push(`Status: ${article.status} | Publish as: ${status} | Tags: ${tags.join(', ') || 'none'}`);
  lines.push('');
  lines.push(body);
  lines.push('');

  if (charCount > MEDIUM_MAX_CHARS) {
    lines.push(`⚠️ WARNING: ${charCount}/${MEDIUM_MAX_CHARS} chars — EXCEEDS Medium limit`);
  } else {
    lines.push(`✓ ${charCount} chars (~${wordCount} words)`);
  }

  if (wordCount < 400) {
    lines.push(`⚡ Article may be too short (${wordCount} words, target 600-900)`);
  } else if (wordCount > 1200) {
    lines.push(`📏 Article is long (${wordCount} words, target 600-900)`);
  }

  if (article.scheduled_at) {
    lines.push(`\nScheduled: ${article.scheduled_at}`);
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
    console.error('Usage: node preview.mjs --brand <brand> [article-id]');
    console.error('Example: node preview.mjs --brand aiwithjai');
    console.error('         node preview.mjs --brand aiwithjai 1');
    process.exit(1);
  }

  const articleId = args.find(a => !isNaN(parseInt(a)) && !a.startsWith('--'));
  const dbPath = getDbPath(brand);

  if (!existsSync(dbPath)) {
    console.error(`No queue for brand "${brand}". Enqueue an article first.`);
    console.error(`  node enqueue.mjs --brand ${brand} drafts/my-article.md`);
    process.exit(1);
  }

  const db = new Database(dbPath);

  let articles;
  if (articleId) {
    articles = db.prepare('SELECT * FROM posts WHERE id = ?').all(articleId);
  } else {
    articles = db.prepare(`
      SELECT * FROM posts
      WHERE status IN ('scheduled', 'draft')
      ORDER BY scheduled_at ASC, id ASC
      LIMIT 5
    `).all();
  }

  if (articles.length === 0) {
    console.log(`[${brand}] No articles to preview`);
    db.close();
    return;
  }

  for (const article of articles) {
    console.log(formatPreview(article, brand));
  }

  db.close();
}

main();
