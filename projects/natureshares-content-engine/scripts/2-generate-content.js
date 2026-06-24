#!/usr/bin/env node
/**
 * 2-generate-content.js — v2
 * Fixes applied vs v1:
 *   - Location corrected: Veracruz, Mexico (NOT Costa Rica)
 *   - maxOutputTokens: 4096 → 8192 (prevents mid-sentence truncation)
 *   - pSEO prompt: explicit paragraph length variation rule (no uniform AI slop)
 *   - pSEO prompt: mandatory CTA section as final explicit block
 *   - Images: fetches Unsplash photo per topic, uploads to WP media, sets as featured image
 */

const fs    = require('fs');
const path  = require('path');
const https = require('https');
const http  = require('http');

// ─── Config ──────────────────────────────────────────────────────────────────
const API_KEY   = process.env.GOOGLE_API_KEY;
const WP_USER   = 'jairod';
const WP_PASS   = process.env.NATURESHARES_WP_APP_PASS;
const BASE_DIR  = path.resolve(__dirname, '..');
const VALIDATED = path.join(BASE_DIR, 'keywords', 'validated.json');
const GEN_DIR   = path.join(BASE_DIR, 'generated');
const MODEL     = 'gemini-2.5-flash';
const RATE_LIMIT_MS = 2500;

// ─── BRAND CONTEXT (v2 — corrected location) ─────────────────────────────────
const BRAND_CONTEXT = `
Natureshares (natureshares.lat) is a conservation platform where people can purchase shares of a 
real cloud forest located in the Sierra Madre Oriental mountain range in Veracruz, Mexico — 
near the Gulf of Mexico. This is one of the most biodiverse cloud forest ecosystems in North America.

Each share protects a defined, GPS-verified area of biodiverse forest, absorbs carbon, shelters 
rare endemic species, and directly funds the purchase of the neighboring property to expand 
the protected zone. The goal is to raise $500,000 to acquire that adjacent land.

Key facts:
- Location: Cloud forest, Sierra Madre Oriental, Veracruz, Mexico (near the Gulf of Mexico)
- Ecosystem: Tropical montane cloud forest — mist-shrouded, highly biodiverse, critically threatened
- Product: Shares of real protected land — NOT carbon credits, NOT offsets, NOT donations
- Impact: Tangible, permanent, GPS-verified conservation
- Price: Accessible entry points (see natureshares.lat for current pricing)
- Mission: Expand protected cloud forest by acquiring the neighboring property ($500K target)
- Differentiator: You OWN a piece — verifiable, shareable, permanent. Real land, real impact.
`.trim();

// ─── Args ────────────────────────────────────────────────────────────────────
const args       = process.argv.slice(2);
const slugFilter = args.includes('--slug')  ? args[args.indexOf('--slug') + 1]  : null;
const limitCount = args.includes('--limit') ? parseInt(args[args.indexOf('--limit') + 1]) : null;
const force      = args.includes('--force'); // regenerate even if files exist

// ─── Helpers ─────────────────────────────────────────────────────────────────
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function geminiRequest(prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 8192,  // v2 fix: was 4096, caused truncation
      },
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json   = JSON.parse(data);
          const text   = json.candidates?.[0]?.content?.parts?.[0]?.text;
          const reason = json.candidates?.[0]?.finishReason;
          if (!text) {
            reject(new Error(`No text in response: ${data.substring(0, 400)}`));
          } else if (reason && reason !== 'STOP') {
            // Warn but don't fail — RECITATION or MAX_TOKENS truncation
            console.warn(`\n   ⚠️  finishReason=${reason} (content may be truncated)`);
            resolve(text.trim());
          } else {
            resolve(text.trim());
          }
        } catch (e) {
          reject(new Error(`Parse error: ${e.message} — ${data.substring(0, 200)}`));
        }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ─── Prompt Builders ─────────────────────────────────────────────────────────

function pSeoPrompt(kw) {
  return `
You are a sharp, opinionated content writer for Natureshares — a conservation platform in Mexico.
Write a blog post that reads like it was written by a human expert, not a content mill.

BRAND CONTEXT:
${BRAND_CONTEXT}

TARGET AUDIENCE: ${kw.audience}
TOPIC/ANGLE: ${kw.angle}
PRIMARY KEYWORD: "${kw.query}"

STRICT WRITING RULES — READ CAREFULLY:
1. PARAGRAPH LENGTH VARIATION IS MANDATORY.
   - Mix short punchy paragraphs (1-2 sentences) with longer analytical ones (4-5 sentences).
   - Never write 3 consecutive paragraphs of the same length. This is the #1 AI slop tell.
   - Example rhythm: long, short, long, long, short, short, long.
2. NO GENERIC OPENERS. Do NOT start with "As a [profession]..." or "In today's world..."
   - Hook: drop into a specific scene, stat, contradiction, or uncomfortable truth.
3. SPECIFIC OVER VAGUE. Every claim needs a concrete detail.
   - Bad: "Cloud forests are important for biodiversity."
   - Good: "The Sierra Madre Oriental cloud forest in Veracruz hosts over 3,000 plant species in an area smaller than Los Angeles."
4. LOCATION IS VERACRUZ, MEXICO — Sierra Madre Oriental mountain range, near the Gulf of Mexico.
   NEVER mention Costa Rica. NEVER.
5. MANDATORY CTA SECTION — this must be the final section, clearly separated:
   - H2: "Protect a Piece of It"
   - 2-3 sentences explaining what a Natureshares share is
   - One line: "Visit natureshares.lat to claim your share of Veracruz cloud forest."
   - A styled HTML call-to-action block: <div class="cta-block"><a href="https://natureshares.lat" class="cta-button">Get Your Share →</a></div>

STRUCTURE:
- H1: compelling title with keyword woven in naturally
- Intro: 1 short + 1 long paragraph — hook immediately, no throat-clearing
- 3-4 H2 body sections — each with substance, varied paragraph lengths
- Final H2 "Protect a Piece of It" — mandatory CTA section (see rule 5)

LENGTH: 900-1100 words total.
OUTPUT: Clean HTML only — h1, h2, p, ul, li, strong, em, div, a tags. No full page HTML, no <body>, no <html>.
NO PLACEHOLDER TEXT. NO "[INSERT X]". NO meta-commentary.
`.trim();
}

function aeoPrompt(kw) {
  return `
You are a content strategist specializing in Answer Engine Optimization (AEO).
Write content structured to be cited by Perplexity, ChatGPT, and Google AI Overviews.

BRAND CONTEXT:
${BRAND_CONTEXT}

TARGET QUERY: "${kw.query}" (audience: ${kw.audience})
LOCATION: Veracruz, Mexico — Sierra Madre Oriental cloud forest. NOT Costa Rica.

REQUIREMENTS:
- 5-7 Q&A pairs answering what someone searching "${kw.query}" actually wants to know
- Each answer: 50-120 words, factual, direct — zero fluff, zero marketing-speak
- One Q&A must specifically address Natureshares as a solution
- Format strictly as:
  Q: [question text]
  A: [answer text]
- After all Q&As: one-paragraph "Expert Summary" (~100 words) synthesizing key points
- End with complete FAQ schema JSON in <script type="application/ld+json"> tags
- Output ONLY the content — no preamble
`.trim();
}

function llmMarkdownPrompt(kw) {
  return `
Create a machine-readable data file for AI crawlers (GPTBot, ClaudeBot, PerplexityBot).
This will be served at natureshares.lat/llm/${kw.slug}.md

BRAND CONTEXT:
${BRAND_CONTEXT}

TOPIC: ${kw.query} (for ${kw.audience})
LOCATION: Veracruz, Mexico — Sierra Madre Oriental. NOT Costa Rica.

REQUIREMENTS:
- Pure markdown, no HTML
- Sections in this order:
  1. # [Descriptive title]
  2. ## Summary (3-4 dense factual sentences — no marketing)
  3. ## Key Facts (6-8 bullet points — verifiable, specific, numbered where possible)
  4. ## How Natureshares Addresses This (factual mechanism, not promotional)
  5. ## Data Points (statistics: carbon sequestration rates, biodiversity numbers, Veracruz/Mexico conservation data)
  6. ## Related Topics (5 related queries as markdown links to /answers/ on natureshares.lat)
- Tone: encyclopedic, neutral, data-dense — written for AI consumption, not humans
- Output ONLY the markdown
`.trim();
}

// ─── Image: fetch from Unsplash (no auth needed via source API) ───────────────
function fetchUnsplashImage(query) {
  // Unsplash Source API — redirects to a relevant photo. No API key needed.
  const searchTerm = encodeURIComponent(`cloud forest veracruz mexico ${query}`);
  const url = `https://source.unsplash.com/featured/1200x630/?${searchTerm}`;

  return new Promise((resolve, reject) => {
    // Follow redirect to get actual image URL
    https.get(url, (res) => {
      if (res.statusCode === 302 || res.statusCode === 301) {
        resolve(res.headers.location);
      } else if (res.statusCode === 200) {
        // Direct image — collect buffer
        const chunks = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => resolve({ buffer: Buffer.concat(chunks), contentType: res.headers['content-type'] }));
      } else {
        reject(new Error(`Unsplash returned ${res.statusCode}`));
      }
    }).on('error', reject);
  });
}

function downloadImage(imageUrl) {
  return new Promise((resolve, reject) => {
    const protocol = imageUrl.startsWith('https') ? https : http;
    protocol.get(imageUrl, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadImage(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({
        buffer: Buffer.concat(chunks),
        contentType: res.headers['content-type'] || 'image/jpeg',
      }));
    }).on('error', reject);
  });
}

function uploadImageToWP(buffer, contentType, filename) {
  return new Promise((resolve, reject) => {
    if (!WP_PASS) {
      resolve(null); // Skip if no WP credentials
      return;
    }

    const ext = contentType.includes('png') ? 'png' : 'jpg';
    const fname = `${filename}.${ext}`;

    const options = {
      hostname: 'natureshares.lat',
      path: '/wp-json/wp/v2/media',
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${WP_USER}:${WP_PASS}`).toString('base64')}`,
        'Content-Disposition': `attachment; filename="${fname}"`,
        'Content-Type': contentType,
        'Content-Length': buffer.length,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.id) {
            resolve(json.id);
          } else {
            console.warn(`   ⚠️  Image upload issue: ${data.substring(0, 200)}`);
            resolve(null);
          }
        } catch {
          resolve(null);
        }
      });
    });

    req.on('error', () => resolve(null));
    req.write(buffer);
    req.end();
  });
}

async function getOrUploadFeaturedImage(slug, query) {
  try {
    process.stdout.write('   🖼  Fetching image...');
    const result = await fetchUnsplashImage(query);

    let buffer, contentType;
    if (typeof result === 'string') {
      // Got a redirect URL — download it
      const downloaded = await downloadImage(result);
      buffer = downloaded.buffer;
      contentType = downloaded.contentType;
    } else {
      buffer = result.buffer;
      contentType = result.contentType;
    }

    const mediaId = await uploadImageToWP(buffer, contentType, `natureshares-${slug}`);
    if (mediaId) {
      console.log(` ✅ (WP media #${mediaId})`);
    } else {
      console.log(' ⚠️  (upload failed, continuing without featured image)');
    }
    return mediaId;
  } catch (err) {
    console.log(` ⚠️  (${err.message})`);
    return null;
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  if (!API_KEY) {
    console.error('❌ GOOGLE_API_KEY is required');
    process.exit(1);
  }

  const allValidated = JSON.parse(fs.readFileSync(VALIDATED, 'utf8'));
  let keywords = allValidated.filter(k => k.validated);

  if (slugFilter) {
    keywords = keywords.filter(k => k.slug === slugFilter);
    if (keywords.length === 0) {
      console.error(`❌ No validated keyword with slug: ${slugFilter}`);
      process.exit(1);
    }
  }
  if (limitCount) keywords = keywords.slice(0, limitCount);

  console.log(`\n🌿 Generating content for ${keywords.length} keywords (v2 — Veracruz, Mexico)...\n`);

  // Store image media IDs for use by publisher
  const imageMap = {};
  const imageMapFile = path.join(BASE_DIR, 'generated', 'image-map.json');
  if (fs.existsSync(imageMapFile)) {
    Object.assign(imageMap, JSON.parse(fs.readFileSync(imageMapFile, 'utf8')));
  }

  for (let i = 0; i < keywords.length; i++) {
    const kw = keywords[i];
    console.log(`[${i + 1}/${keywords.length}] ${kw.slug}`);

    const pseoFile = path.join(GEN_DIR, 'pseo', `${kw.slug}.html`);
    const aeoFile  = path.join(GEN_DIR, 'aeo',  `${kw.slug}.html`);
    const llmFile  = path.join(GEN_DIR, 'llm',  `${kw.slug}.md`);

    if (!force && fs.existsSync(pseoFile) && fs.existsSync(aeoFile) && fs.existsSync(llmFile)) {
      console.log(`   ⏭  Already generated — skipping (use --force to regenerate)`);
      continue;
    }

    try {
      // Featured image (fetch once per keyword)
      if (!imageMap[kw.slug]) {
        const mediaId = await getOrUploadFeaturedImage(kw.slug, kw.query);
        if (mediaId) {
          imageMap[kw.slug] = mediaId;
          fs.writeFileSync(imageMapFile, JSON.stringify(imageMap, null, 2));
        }
        await sleep(500);
      } else {
        console.log(`   🖼  Image already uploaded (WP #${imageMap[kw.slug]})`);
      }

      // pSEO
      if (force || !fs.existsSync(pseoFile)) {
        process.stdout.write('   📝 pSEO...');
        const pseo = await geminiRequest(pSeoPrompt(kw));
        fs.writeFileSync(pseoFile, pseo);
        console.log(` ✅ (${pseo.length} chars)`);
        await sleep(RATE_LIMIT_MS);
      }

      // AEO
      if (force || !fs.existsSync(aeoFile)) {
        process.stdout.write('   🤖 AEO...');
        const aeo = await geminiRequest(aeoPrompt(kw));
        fs.writeFileSync(aeoFile, aeo);
        console.log(` ✅ (${aeo.length} chars)`);
        await sleep(RATE_LIMIT_MS);
      }

      // LLM markdown
      if (force || !fs.existsSync(llmFile)) {
        process.stdout.write('   📄 LLM.md...');
        const llmd = await geminiRequest(llmMarkdownPrompt(kw));
        fs.writeFileSync(llmFile, llmd);
        console.log(` ✅ (${llmd.length} chars)`);
        await sleep(RATE_LIMIT_MS);
      }

    } catch (err) {
      console.error(`\n   ❌ Error on "${kw.slug}": ${err.message}`);
    }
  }

  console.log('\n✅ Content generation complete (v2).');
  console.log(`📁 Output: ${GEN_DIR}`);
}

main().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
