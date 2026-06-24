import Database from 'better-sqlite3';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const DRY_RUN = process.argv.includes('--dry-run');
const MEDIUM_TOKEN = process.env.MEDIUM_TOKEN || process.env.MKTG_MEDIUM_TOKEN;

function getBrandDir(brand) {
  return join(__dirname, '..', brand, 'smm-automation', 'medium-posting-queue');
}

function getDbPath(brand) {
  return join(getBrandDir(brand), 'medium-post-queue.db');
}

function getConfigPath(brand) {
  return join(getBrandDir(brand), '.medium-config.json');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getMediumUserId(token) {
  const res = await fetch('https://api.medium.com/v1/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Medium /v1/me failed (${res.status}): ${text}`);
  }
  const data = await res.json();
  return data.data.id;
}

function loadOrFetchUserId(brand, token) {
  const configPath = getConfigPath(brand);
  if (existsSync(configPath)) {
    try {
      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      if (config.userId && config.cachedAt) {
        const age = Date.now() - new Date(config.cachedAt).getTime();
        if (age < 86400000) return config.userId;
      }
    } catch {}
  }
  return null;
}

function cacheUserId(brand, userId) {
  const configPath = getConfigPath(brand);
  writeFileSync(configPath, JSON.stringify({ userId, cachedAt: new Date().toISOString() }, null, 2));
}

async function publishToMedium({ title, content, tags, publishStatus, token, userId }) {
  const body = {
    title,
    contentFormat: 'markdown',
    content,
    tags: tags.slice(0, 5),
    publishStatus: publishStatus || 'unlisted',
  };

  const res = await fetch(`https://api.medium.com/v1/users/${userId}/posts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    const errMsg = data.errors?.[0]?.message || JSON.stringify(data).slice(0, 300);
    throw new Error(`Medium API error (${res.status}): ${errMsg}`);
  }

  return data.data;
}

function previewArticle(article, brand) {
  const wordCount = article.body.split(/\s+/).filter(Boolean).length;
  const tags = JSON.parse(article.tags || '[]');

  console.log('\n' + '='.repeat(50));
  console.log(`[${brand}] Article #${article.id}: "${article.title}"`);
  console.log('='.repeat(50));
  console.log('');
  console.log(article.body.slice(0, 1000) + (article.body.length > 1000 ? '\n... [truncated]' : ''));
  console.log('');
  console.log(`~${wordCount} words | ${[...article.body].length} chars | ${tags.length} tags`);
  console.log(`Publish as: ${article.publish_status || 'unlisted'}`);
}

async function main() {
  const args = process.argv.slice(2);

  const brandIdx = args.indexOf('--brand');
  const brand = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : null;
  const draftId = args.find((a, i) => args[i - 1] === '--draft');

  if (!brand) {
    console.error('Usage: node publish-medium.mjs --brand <brand> [--draft <id>] [--dry-run]');
    console.error('Example: node publish-medium.mjs --brand aiwithjai');
    console.error('         node publish-medium.mjs --brand aiwithjai --draft 1');
    console.error('         node publish-medium.mjs --brand aiwithjai --draft 1 --dry-run');
    process.exit(1);
  }

  if (!MEDIUM_TOKEN) {
    console.error('No Medium API token found. Set MEDIUM_TOKEN or MKTG_MEDIUM_TOKEN env var.');
    console.error('Get one at: https://medium.com/settings/tokens');
    process.exit(1);
  }

  const dbPath = getDbPath(brand);
  if (!existsSync(dbPath)) {
    console.error(`No queue for brand "${brand}"`);
    process.exit(1);
  }

  const db = new Database(dbPath);

  let article;
  if (draftId) {
    article = db.prepare(`SELECT * FROM posts WHERE id = ? AND status = 'scheduled'`).get(draftId);
  } else {
    const now = new Date().toISOString();
    article = db.prepare(`
      SELECT * FROM posts
      WHERE status = 'scheduled'
        AND (scheduled_at IS NULL OR scheduled_at <= ?)
      ORDER BY scheduled_at ASC, id ASC
      LIMIT 1
    `).get(now);
  }

  if (!article) {
    console.log(`[${brand}] No articles ready to publish`);
    db.close();
    process.exit(0);
  }

  previewArticle(article, brand);

  if (DRY_RUN) {
    console.log(`\n[Dry run — no submission to Medium]`);
    db.close();
    process.exit(0);
  }

  db.prepare(`UPDATE posts SET status = 'publishing', updated_at = datetime('now') WHERE id = ?`).run(article.id);

  try {
    let userId = loadOrFetchUserId(brand, MEDIUM_TOKEN);
    if (!userId) {
      console.log(`Fetching Medium user ID...`);
      userId = await getMediumUserId(MEDIUM_TOKEN);
      cacheUserId(brand, userId);
      console.log(`Authenticated as user ${userId}`);
    }

    const tags = JSON.parse(article.tags || '[]');
    const result = await publishToMedium({
      title: article.title,
      content: article.body,
      tags,
      publishStatus: article.publish_status || 'unlisted',
      token: MEDIUM_TOKEN,
      userId,
    });

    db.prepare(`
      UPDATE posts
      SET status = 'published', published_at = datetime('now'), medium_url = ?, error = NULL, updated_at = datetime('now')
      WHERE id = ?
    `).run(result.url, article.id);

    console.log(`✓ [${brand}] Article #${article.id} published: ${result.url}`);
  } catch (e) {
    const err = e.message?.slice(0, 500) || 'Unknown error';
    db.prepare(`UPDATE posts SET status = 'failed', error = ?, updated_at = datetime('now') WHERE id = ?`).run(err, article.id);
    console.error(`✗ [${brand}] Article #${article.id} failed: ${err}`);
    process.exit(1);
  }

  db.close();
}

main();
