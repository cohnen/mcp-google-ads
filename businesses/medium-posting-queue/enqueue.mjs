import Database from 'better-sqlite3';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getBrandDir(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'medium-posting-queue');
}

function getDbPath(brand) {
  return join(getBrandDir(brand), 'medium-post-queue.db');
}

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function initDb(dbPath) {
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
  const db = new Database(dbPath);
  db.exec(schema);
  db.close();
}

function parseArticleFile(filePath) {
  const content = readFileSync(filePath, 'utf8');
  const articleSections = content.split(/^## Article /m).filter(s => s.trim().length > 0);
  const articles = [];

  for (const section of articleSections) {
    const headerLine = section.split('\n')[0];
    const angleMatch = headerLine.match(/.+?\s*\((.+?)\)\s*$/);
    const titleMatch = section.match(/\*\*Title:\*\*\s*(.+)/)?.[1]?.trim();
    const hookMatch = section.match(/\*\*Hook:\*\*\s*(.+)/)?.[1]?.trim();
    const tagsMatch = section.match(/\*\*Tags:\*\*\s*(.+)/)?.[1]?.trim();
    const publishStatusMatch = section.match(/\*\*Status:\*\*\s*(.+)/)?.[1]?.trim();

    const tags = tagsMatch
      ? tagsMatch.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
      : [];

    const bodyMatch = section.match(/\*\*Body:\*\*\s*\n([\s\S]*?)(?=\n---|\n\*\*|$)/);
    const body = bodyMatch?.[1]?.trim() || '';

    if (body) {
      const validStatuses = ['draft', 'unlisted', 'public'];
      const publishStatus = publishStatusMatch && validStatuses.includes(publishStatusMatch.toLowerCase())
        ? publishStatusMatch.toLowerCase()
        : 'unlisted';

      articles.push({
        title: titleMatch || angleMatch?.[1] || 'untitled',
        hook: hookMatch || '',
        body,
        tags,
        publishStatus,
        charCount: [...body].length,
      });
    }
  }

  return articles;
}

function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node enqueue.mjs --brand <brand> <article-file.md> [--schedule <YYYY-MM-DDTHH:MM>]');
    console.error('Example: node enqueue.mjs --brand aiwithjai drafts/api-cost-safety.md --schedule 2026-05-28T17:30:00');
    process.exit(1);
  }

  const fileIdx = args.findIndex(a => !a.startsWith('--') && args.indexOf(a) !== brandIdx - 1 && args.indexOf(a) !== brandIdx && args.indexOf(a) !== brandIdx + 1);
  const filePath = fileIdx !== -1 ? args[fileIdx] : null;

  if (!filePath) {
    console.error('No article file specified');
    process.exit(1);
  }

  const scheduleIdx = args.indexOf('--schedule');
  const scheduledAt = scheduleIdx !== -1 && args[scheduleIdx + 1] ? args[scheduleIdx + 1] : null;

  const brandDir = getBrandDir(brand);
  const dbPath = getDbPath(brand);

  ensureDir(brandDir);

  if (!existsSync(dbPath)) {
    initDb(dbPath);
    console.log(`Initialized new queue for brand: ${brand}`);
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  const articles = parseArticleFile(filePath);
  const sourceFile = basename(filePath);

  if (articles.length === 0) {
    console.error('No articles found in file. Format: ## Article (Angle)\\n**Title:** ...\\n**Body:** ...');
    process.exit(1);
  }

  const insertArticle = db.prepare(`
    INSERT INTO posts (source_file, title, hook, body, tags, publish_status, char_count, status, scheduled_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const enqueueAll = db.transaction(() => {
    for (const article of articles) {
      const status = scheduledAt ? 'scheduled' : 'draft';
      const result = insertArticle.run(
        sourceFile, article.title, article.hook, article.body,
        JSON.stringify(article.tags), article.publishStatus,
        article.charCount, status, scheduledAt,
      );
      const tagInfo = article.tags.length > 0 ? ` [${article.tags.join(', ')}]` : '';
      const wordCount = article.body.split(/\s+/).filter(Boolean).length;
      const warn = wordCount < 400 ? ` ⚠️ SHORT (${wordCount} words, target 600-900)` : wordCount > 1200 ? ` ⚠️ LONG (${wordCount} words, target 600-900)` : '';
      console.log(`  [${brand}] Article ${result.lastInsertRowid}: "${article.title}" — ${article.charCount}c${tagInfo}${warn}${scheduledAt ? ` [${scheduledAt}]` : ' [draft]'}`);
    }
    console.log(`\nEnqueued ${articles.length} article(s) from ${sourceFile}`);
  });

  enqueueAll();
  db.close();
}

main();
