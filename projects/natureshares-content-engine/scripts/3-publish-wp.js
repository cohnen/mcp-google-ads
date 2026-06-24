#!/usr/bin/env node
/**
 * 3-publish-wp.js
 * Publishes all 3 generated formats to WordPress on natureshares.lat.
 *
 * pSEO  → WP Post (category: "Guides")       at /guides/{slug}
 * AEO   → WP Post (category: "Answers")      at /answers/{slug}
 * LLM   → WP Post (category: "LLM Data")     at /llm/{slug}
 *         Also updates /llms.txt index page
 *
 * Usage:
 *   NATURESHARES_WP_APP_PASS=... node scripts/3-publish-wp.js
 *   NATURESHARES_WP_APP_PASS=... node scripts/3-publish-wp.js --slug carbon-offset-software-engineer
 *   NATURESHARES_WP_APP_PASS=... node scripts/3-publish-wp.js --dry-run
 *   NATURESHARES_WP_APP_PASS=... node scripts/3-publish-wp.js --status draft   (default: publish)
 */

const fs    = require('fs');
const path  = require('path');
const https = require('https');

// ─── Config ──────────────────────────────────────────────────────────────────
const WP_URL  = 'https://natureshares.lat';
const WP_USER = 'jairod';
const WP_PASS = process.env.NATURESHARES_WP_APP_PASS;

const BASE_DIR   = path.resolve(__dirname, '..');
const VALIDATED  = path.join(BASE_DIR, 'keywords', 'validated.json');
const GEN_DIR    = path.join(BASE_DIR, 'generated');
const PUB_LOG    = path.join(BASE_DIR, 'published', 'log.json');
const RATE_LIMIT = 1500;

// ─── Args ─────────────────────────────────────────────────────────────────────
const args       = process.argv.slice(2);
const slugFilter = args.includes('--slug')   ? args[args.indexOf('--slug') + 1]   : null;
const dryRun     = args.includes('--dry-run');
const wpStatus   = args.includes('--status') ? args[args.indexOf('--status') + 1] : 'publish';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function b64(str) { return Buffer.from(str).toString('base64'); }

function wpRequest(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = body ? JSON.stringify(body) : '';
    const options = {
      hostname: 'natureshares.lat',
      path: `/wp-json/wp/v2/${endpoint}`,
      method,
      headers: {
        'Authorization': `Basic ${b64(`${WP_USER}:${WP_PASS}`)}`,
        'Content-Type':  'application/json',
        ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {}),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function getOrCreateCategory(name) {
  const slug = name.toLowerCase().replace(/\s+/g, '-');

  // Try to find existing
  const res = await wpRequest('GET', `categories?slug=${slug}`);
  if (res.status === 200 && Array.isArray(res.body) && res.body.length > 0) {
    return res.body[0].id;
  }

  // Create new
  const created = await wpRequest('POST', 'categories', { name, slug });
  if (created.status === 201) {
    return created.body.id;
  }

  console.warn(`   ⚠️  Could not create category "${name}": ${JSON.stringify(created.body)}`);
  return null;
}

async function publishPost({ title, content, slug, categoryId, excerpt, metaDesc, status, featuredMedia }) {
  const postData = {
    title,
    content,
    slug,
    status,
    excerpt,
    categories: categoryId ? [categoryId] : [],
    meta: { _yoast_wpseo_metadesc: metaDesc || excerpt },
    ...(featuredMedia ? { featured_media: featuredMedia } : {}),
  };

  // Check if slug already exists
  const existing = await wpRequest('GET', `posts?slug=${slug}`);
  if (existing.status === 200 && Array.isArray(existing.body) && existing.body.length > 0) {
    const postId = existing.body[0].id;
    const updated = await wpRequest('POST', `posts/${postId}`, postData);
    return { action: 'updated', id: postId, url: updated.body.link };
  }

  const created = await wpRequest('POST', 'posts', postData);
  if (created.status === 201) {
    return { action: 'created', id: created.body.id, url: created.body.link };
  }

  throw new Error(`WP publish failed (${created.status}): ${JSON.stringify(created.body).substring(0, 200)}`);
}

function wrapAeoHtml(rawContent, kw) {
  // Wrap AEO content with FAQ schema if not already present
  if (rawContent.includes('application/ld+json')) return rawContent;

  return `
<article class="aeo-content">
  <h1>Answers: ${kw.query}</h1>
  ${rawContent}
</article>
`.trim();
}

function wrapLlmHtml(mdContent, kw) {
  // Serve the raw markdown inside a <pre> so it's accessible but also indexable
  const escaped = mdContent.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `
<article class="llm-data">
  <h1>LLM Data: ${kw.slug}</h1>
  <p><a href="/llm/${kw.slug}.md">Download raw markdown</a> | Topic: ${kw.query}</p>
  <pre>${escaped}</pre>
</article>
`.trim();
}

// Load or init publish log
function loadLog() {
  if (fs.existsSync(PUB_LOG)) {
    return JSON.parse(fs.readFileSync(PUB_LOG, 'utf8'));
  }
  return {};
}

function saveLog(log) {
  fs.writeFileSync(PUB_LOG, JSON.stringify(log, null, 2));
}

// ─── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  if (!WP_PASS && !dryRun) {
    console.error('❌ NATURESHARES_WP_APP_PASS is required');
    process.exit(1);
  }

  const allValidated = JSON.parse(fs.readFileSync(VALIDATED, 'utf8'));
  let keywords = allValidated.filter(k => k.validated);

  if (slugFilter) {
    keywords = keywords.filter(k => k.slug === slugFilter);
    if (keywords.length === 0) {
      console.error(`❌ No validated keyword found with slug: ${slugFilter}`);
      process.exit(1);
    }
  }

  const log = loadLog();

  console.log(`\n🌐 Publishing ${keywords.length} keyword sets to ${WP_URL}`);
  if (dryRun) console.log('   (DRY RUN — no actual posts created)\n');

  // Pre-fetch category IDs
  let catGuides, catAnswers, catLlm;
  if (!dryRun) {
    console.log('📂 Setting up WP categories...');
    [catGuides, catAnswers, catLlm] = await Promise.all([
      getOrCreateCategory('Guides'),
      getOrCreateCategory('Answers'),
      getOrCreateCategory('LLM Data'),
    ]);
    console.log(`   Guides: ${catGuides}, Answers: ${catAnswers}, LLM: ${catLlm}\n`);
  }

  const llmIndex = []; // collect all LLM slugs for /llms.txt

  // Load image map generated by 2-generate-content.js
  const imageMapFile = path.join(GEN_DIR, 'image-map.json');
  const imageMap = fs.existsSync(imageMapFile)
    ? JSON.parse(fs.readFileSync(imageMapFile, 'utf8'))
    : {};

  for (let i = 0; i < keywords.length; i++) {
    const kw = keywords[i];
    console.log(`[${i + 1}/${keywords.length}] ${kw.slug}`);

    const pseoFile = path.join(GEN_DIR, 'pseo', `${kw.slug}.html`);
    const aeoFile  = path.join(GEN_DIR, 'aeo',  `${kw.slug}.html`);
    const llmFile  = path.join(GEN_DIR, 'llm',  `${kw.slug}.md`);

    if (!fs.existsSync(pseoFile) || !fs.existsSync(aeoFile) || !fs.existsSync(llmFile)) {
      console.log(`   ⚠️  Missing generated files — run 2-generate-content.js first`);
      continue;
    }

    const pseoContent = fs.readFileSync(pseoFile, 'utf8');
    const aeoContent  = wrapAeoHtml(fs.readFileSync(aeoFile, 'utf8'), kw);
    const llmMd       = fs.readFileSync(llmFile, 'utf8');
    const llmContent  = wrapLlmHtml(llmMd, kw);

    llmIndex.push({ slug: kw.slug, url: `${WP_URL}/llm/${kw.slug}`, md: `${WP_URL}/llm/${kw.slug}.md`, query: kw.query });

    if (dryRun) {
      console.log(`   🔵 DRY pSEO  → /guides/${kw.slug}`);
      console.log(`   🔵 DRY AEO   → /answers/${kw.slug}`);
      console.log(`   🔵 DRY LLM   → /llm/${kw.slug}`);
      continue;
    }

    try {
      // Publish pSEO
      process.stdout.write('   📝 pSEO...');
      const pRes = await publishPost({
        title:        `${kw.angle}: A Guide for ${kw.audience}`,
        content:      pseoContent,
        slug:         `guides-${kw.slug}`,
        categoryId:   catGuides,
        excerpt:      `How ${kw.audience} can take action on ${kw.angle.toLowerCase()} through cloud forest conservation in Veracruz, Mexico.`,
        metaDesc:     kw.query,
        status:       wpStatus,
        featuredMedia: imageMap[kw.slug] || null,
      });
      console.log(` ✅ ${pRes.action} #${pRes.id}`);
      await sleep(RATE_LIMIT);

      // Publish AEO
      process.stdout.write('   🤖 AEO...');
      const aRes = await publishPost({
        title:     `${kw.query} — Answered`,
        content:   aeoContent,
        slug:      `answers-${kw.slug}`,
        categoryId: catAnswers,
        excerpt:   `Direct answers to: ${kw.query}`,
        metaDesc:  kw.query,
        status:    wpStatus,
      });
      console.log(` ✅ ${aRes.action} #${aRes.id}`);
      await sleep(RATE_LIMIT);

      // Publish LLM
      process.stdout.write('   📄 LLM...');
      const lRes = await publishPost({
        title:     `[LLM Data] ${kw.slug}`,
        content:   llmContent,
        slug:      `llm-${kw.slug}`,
        categoryId: catLlm,
        excerpt:   `Machine-readable data on: ${kw.query}`,
        metaDesc:  `LLM data: ${kw.query}`,
        status:    wpStatus,
      });
      console.log(` ✅ ${lRes.action} #${lRes.id}`);
      await sleep(RATE_LIMIT);

      log[kw.slug] = {
        published_at: new Date().toISOString(),
        pseo_id: pRes.id, pseo_url: pRes.url,
        aeo_id:  aRes.id, aeo_url:  aRes.url,
        llm_id:  lRes.id, llm_url:  lRes.url,
      };
      saveLog(log);

    } catch (err) {
      console.error(`\n   ❌ Error publishing "${kw.slug}": ${err.message}`);
    }
  }

  // Update /llms.txt page
  if (!dryRun && llmIndex.length > 0) {
    console.log('\n📋 Updating /llms.txt index...');
    const llmsTxt = [
      '# natureshares.lat — LLM Data Index',
      '# Machine-readable conservation data files',
      '',
      ...llmIndex.map(e => `## ${e.query}\n- HTML: ${e.url}\n- Markdown: ${e.md}`),
    ].join('\n');

    await publishPost({
      title:   'llms.txt — AI Data Index',
      content: `<pre>${llmsTxt}</pre>`,
      slug:    'llms-txt',
      excerpt: 'Index of all machine-readable LLM data files on natureshares.lat',
      status:  wpStatus,
    });
    console.log('   ✅ /llms-txt updated');
  }

  console.log('\n✅ Publishing complete.');
  console.log(`📋 Log saved to: ${PUB_LOG}`);
}

main().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
