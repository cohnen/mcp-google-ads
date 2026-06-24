import Database from 'better-sqlite3';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getBrandDir(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'linkedin-posting-queue');
}

function getDbPath(brand) {
  const dir = getBrandDir(brand);
  return join(dir, 'linkedin-post-queue.db');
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

function parsePostFile(filePath) {
  const content = readFileSync(filePath, 'utf8');
  const postSections = content.split(/^## Post /m).filter(s => s.trim().length > 0);
  const posts = [];

  for (const section of postSections) {
    const headerLine = section.split('\n')[0];
    const angleMatch = headerLine.match(/.+?\s*\((.+?)\)\s*$/);
    const titleMatch = section.match(/\*\*Title:\*\*\s*(.+)/)?.[1]?.trim();
    const hookMatch = section.match(/\*\*Hook:\*\*\s*(.+)/)?.[1]?.trim();

    const imagesMatch = section.match(/\*\*Images:\*\*\s*(.+)/)?.[1]?.trim();
    const images = imagesMatch
      ? imagesMatch.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const bodyMatch = section.match(/\*\*Body:\*\*\s*\n([\s\S]*?)(?=\n---|\n\*\*|$)/);
    const body = bodyMatch?.[1]?.trim() || '';

    if (body) {
      posts.push({
        title: titleMatch || angleMatch?.[1] || 'untitled',
        hook: hookMatch || '',
        body,
        images,
        charCount: [...body].length,
      });
    }
  }

  return posts;
}

function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;

  if (!brand) {
    console.error('Usage: node enqueue.mjs --brand <brand> <post-file.md> [--schedule <YYYY-MM-DDTHH:MM>]');
    console.error('Example: node enqueue.mjs --brand aiwithjai threads/my-post.md --schedule 2026-05-28T17:30:00');
    process.exit(1);
  }

  const fileIdx = args.findIndex(a => !a.startsWith('--') && args.indexOf(a) !== brandIdx && args.indexOf(a) !== brandIdx + 1);
  const filePath = fileIdx !== -1 ? args[fileIdx] : null;

  if (!filePath) {
    console.error('No post file specified');
    process.exit(1);
  }

  const scheduleIdx = args.indexOf('--schedule');
  const scheduledAt = scheduleIdx !== -1 && args[scheduleIdx + 1] ? args[scheduleIdx + 1] : null;

  const brandDir = getBrandDir(brand);
  const dbPath = getDbPath(brand);
  const threadsDir = join(brandDir, 'threads');

  ensureDir(brandDir);
  ensureDir(threadsDir);

  if (!existsSync(dbPath)) {
    initDb(dbPath);
    console.log(`Initialized new queue for brand: ${brand}`);
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  const posts = parsePostFile(filePath);
  const sourceFile = basename(filePath);

  const insertPost = db.prepare(`
    INSERT INTO posts (source_file, title, hook, body, images, char_count, status, scheduled_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const enqueueAll = db.transaction(() => {
    for (const post of posts) {
      const status = scheduledAt ? 'scheduled' : 'draft';
      const result = insertPost.run(
        sourceFile, post.title, post.hook, post.body,
        JSON.stringify(post.images), post.charCount,
        status, scheduledAt,
      );
      const imgs = post.images.length > 0 ? ` + ${post.images.length} images` : '';
      const warn = post.charCount > 3000 ? ' ⚠️ OVER 3000 CHARS' : '';
      console.log(`  [${brand}] Post ${result.lastInsertRowid}: "${post.title}" — ${post.charCount} chars${imgs}${warn}${scheduledAt ? ` [${scheduledAt}]` : ' [draft]'}`);
    }
    console.log(`\nEnqueued ${posts.length} posts from ${sourceFile}`);
  });

  enqueueAll();
  db.close();
}

main();
