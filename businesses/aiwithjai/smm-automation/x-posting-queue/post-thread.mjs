import Database from 'better-sqlite3';
import { spawnSync, execSync } from 'child_process';
import { writeFileSync, unlinkSync, readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';

const authEnvPath = join(process.env.HOME || '/Users/clawdbot', '.config', 'bird', 'auth.env');
if (existsSync(authEnvPath)) {
  const envContent = readFileSync(authEnvPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const match = line.match(/^(\w+)=(.+)/);
    if (match) process.env[match[1]] = match[2];
  }
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'x-post-queue.db');
const DRY_RUN = process.argv.includes('--dry-run');
const JSON_OUTPUT = process.argv.includes('--json');
const FORCE = process.argv.includes('--force');
const THREAD_ID = process.argv.find((a, i) => process.argv[i - 1] === '--thread');

const ALLOWED_SLOTS_UTC = [13, 17, 22];

function isWithinPostingSlot() {
  const now = new Date();
  const h = now.getUTCHours();
  const m = now.getUTCMinutes();
  return ALLOWED_SLOTS_UTC.some(slot => h === slot && m <= 59);
}

const COOLDOWN_MS = Number(process.env.X_POST_COOLDOWN_MS || 30000);
const RETRY_ATTEMPTS = Number(process.env.X_POST_RETRY_ATTEMPTS || 3);
const RETRY_BASE_DELAY_MS = Number(process.env.X_POST_RETRY_BASE_DELAY_MS || 60000);
const FAILURE_COOLDOWN_MS = Number(process.env.X_POST_FAILURE_COOLDOWN_MS || 30 * 60 * 1000);

function sleep(ms) {
  if (ms <= 0) return;
  spawnSync('python3', ['-c', `import time; time.sleep(${ms / 1000})`], {
    stdio: 'ignore',
    timeout: Math.ceil(ms / 1000) + 5,
  });
}

function jitter(ms, pct = 0.25) {
  const spread = Math.floor(ms * pct);
  return ms + Math.floor((Math.random() * 2 - 1) * spread);
}

function truncate(text, max = 240) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function isRetryableError(errorText) {
  const text = String(errorText || '').toLowerCase();
  if (!text) return false;
  return [
    '429',
    'rate limit',
    'timeout',
    'timed out',
    'econnreset',
    'socket hang up',
    'temporar',
    'bad gateway',
    '502',
    '503',
    '504',
    'internal server error',
    'service unavailable',
  ].some((needle) => text.includes(needle));
}

const postedTweetIds = new Set();

function birdCmd(subcommand, text) {
  const parts = subcommand.split(' ');
  const args = [...parts, text, '--plain'];
  try {
    const result = spawnSync('bird', args, {
      encoding: 'utf8',
      timeout: 30000,
      env: { ...process.env },
    });
    const output = (result.stdout || '') + (result.stderr || '');
    if (output.includes('[ok]')) {
      const urlMatch = output.match(/url:\s*(https:\/\/x\.com\/\S+\/status\/(\d+))/);
      if (urlMatch?.[2]) postedTweetIds.add(urlMatch[2]);
      return { success: true, tweetId: urlMatch?.[2], output: output.trim() };
    }
    if (output.includes('Tweet created but no ID returned')) {
      sleep(3000);
      if (subcommand.startsWith('reply')) {
        const parentId = parts[1];
        const lookup = spawnSync('bird', ['replies', parentId, '--plain'], {
          encoding: 'utf8',
          timeout: 15000,
          env: { ...process.env },
        });
        const lookupOutput = (lookup.stdout || '') + (lookup.stderr || '');
        const ids = [...lookupOutput.matchAll(/status\/(\d{15,})/g)].map(m => m[1]);
        const newId = ids.find(id => !postedTweetIds.has(id));
        if (newId) {
          postedTweetIds.add(newId);
          return { success: true, tweetId: newId, output: output.trim() };
        }
      } else {
        const home = spawnSync('bird', ['home', '-n', '1', '--plain'], { encoding: 'utf8', timeout: 15000, env: { ...process.env } });
        const homeOutput = (home.stdout || '') + (home.stderr || '');
        const idMatch = homeOutput.match(/status\/(\d{15,})/);
        const newId = idMatch?.[1] && !postedTweetIds.has(idMatch[1]) ? idMatch[1] : null;
        if (newId) {
          postedTweetIds.add(newId);
          return { success: true, tweetId: newId, output: output.trim() };
        }
      }
    }
    return { success: false, error: output.slice(0, 500) };
  } catch (err) {
    return { success: false, error: err.message?.slice(0, 500) };
  }
}

function xPost(text) {
  return birdCmd('tweet', text);
}

function xReply(replyToId, text) {
  return birdCmd(`reply ${replyToId}`, text);
}

function postWithRetry({ previousTweetId, text, position, totalTweets }) {
  let lastResult = { success: false, error: 'unknown error' };

  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt++) {
    console.log(`  Attempt ${attempt}/${RETRY_ATTEMPTS} as ${previousTweetId ? `reply to ${previousTweetId}` : 'new tweet'}`);

    const result = previousTweetId
      ? xReply(previousTweetId, text)
      : xPost(text);

    if (result.success) {
      return { ...result, attemptsUsed: attempt, retryable: false };
    }

    lastResult = result;
    const retryable = isRetryableError(result.error);
    console.error(`  Attempt ${attempt} failed: ${truncate(result.error)}`);

    if (!retryable || attempt === RETRY_ATTEMPTS) {
      return { ...result, attemptsUsed: attempt, retryable };
    }

    const delay = jitter(RETRY_BASE_DELAY_MS * (2 ** (attempt - 1)));
    console.log(`  Retryable failure. Cooling down ${(delay / 1000).toFixed(0)}s before retry...`);
    sleep(delay);
  }

  return { ...lastResult, attemptsUsed: RETRY_ATTEMPTS, retryable: isRetryableError(lastResult.error) };
}

function main() {
  if (!DRY_RUN && !FORCE && !THREAD_ID && !isWithinPostingSlot()) {
    const h = new Date().getUTCHours();
    const msg = `Outside posting window (current UTC hour: ${h}). Allowed slots: ${ALLOWED_SLOTS_UTC.join(', ')} UTC. Use --force to override.`;
    if (JSON_OUTPUT) {
      console.log(JSON.stringify({ status: 'blocked', message: msg }));
    } else {
      console.log(msg);
    }
    return;
  }

  const db = new Database(DB_PATH, { readonly: DRY_RUN });

  let threads;

  if (THREAD_ID) {
    threads = db.prepare(`
      SELECT * FROM threads WHERE id = ? AND status = 'scheduled'
    `).all(THREAD_ID);
  } else {
    const now = new Date().toISOString();
    threads = db.prepare(`
      SELECT * FROM threads
      WHERE status = 'scheduled'
        AND (scheduled_at IS NULL OR scheduled_at <= ?)
      ORDER BY scheduled_at ASC, id ASC
      LIMIT 1
    `).all(now);
  }

  if (threads.length === 0) {
    if (JSON_OUTPUT) {
      console.log(JSON.stringify({ status: 'empty', message: 'No threads ready to post' }));
    } else {
      console.log('No threads ready to post');
    }
    db.close();
    return;
  }

  const thread = threads[0];
  const tweets = db.prepare(`
    SELECT * FROM tweets
    WHERE thread_id = ?
    ORDER BY position ASC
  `).all(thread.id);

  for (const t of tweets) {
    if (t.tweet_id) postedTweetIds.add(t.tweet_id);
  }

  console.log(`Posting thread ${thread.id}: "${thread.angle}" (${tweets.length} tweets)`);
  if (DRY_RUN) {
    console.log('[DRY RUN]');
    console.log(`Cooldown between tweets: ${Math.round(COOLDOWN_MS / 1000)}s`);
    console.log(`Retry attempts per tweet: ${RETRY_ATTEMPTS}`);
  }

  if (!DRY_RUN) {
    db.prepare(`UPDATE threads SET status = 'posting', updated_at = datetime('now') WHERE id = ?`).run(thread.id);
  }

  let previousTweetId = null;
  let postedCount = 0;
  let failedAt = null;
  let finalThreadStatus = 'posted';
  let finalThreadError = null;

  for (const tweet of tweets) {
    if (tweet.status === 'posted' && tweet.tweet_id) {
      console.log(`\n  [${tweet.position}/${tweets.length}] SKIP (already posted: ${tweet.tweet_id})`);
      previousTweetId = tweet.tweet_id;
      postedCount++;
      continue;
    }

    const charCount = [...tweet.text].length;
    console.log(`\n  [${tweet.position}/${tweets.length}] (${charCount} chars) ${tweet.is_cta ? '[CTA] ' : ''}${tweet.text.slice(0, 80)}...`);

    if (charCount > 280) {
      console.log('  SKIP: exceeds 280 chars');
      if (!DRY_RUN) {
        db.prepare(`UPDATE tweets SET status = 'failed', error = 'exceeds 280 chars' WHERE id = ?`).run(tweet.id);
      }
      failedAt = tweet.position;
      finalThreadStatus = 'failed';
      finalThreadError = `Failed at position ${failedAt}: exceeds 280 chars`;
      break;
    }

    if (DRY_RUN) {
      console.log(`  Would post as ${previousTweetId ? 'reply to ' + previousTweetId : 'new tweet'}`);
      previousTweetId = `dry_${tweet.position}`;
      continue;
    }

    const result = postWithRetry({
      previousTweetId,
      text: tweet.text,
      position: tweet.position,
      totalTweets: tweets.length,
    });

    if (result.success) {
      console.log(`  POSTED: ${result.tweetId}`);
      db.prepare(`
        UPDATE tweets SET status = 'posted', tweet_id = ?, posted_at = datetime('now'), error = NULL
        WHERE id = ?
      `).run(result.tweetId, tweet.id);
      previousTweetId = result.tweetId;
      postedCount++;
    } else {
      const message = truncate(result.error, 400);
      console.error(`  FAILED after ${result.attemptsUsed} attempt(s): ${message}`);
      db.prepare(`
        UPDATE tweets SET status = 'failed', error = ?
        WHERE id = ?
      `).run(message, tweet.id);
      failedAt = tweet.position;

      if (result.retryable) {
        finalThreadStatus = 'scheduled';
        finalThreadError = `Retryable failure at position ${failedAt}; cooled down for ${Math.round(FAILURE_COOLDOWN_MS / 60000)}m: ${message}`;
      } else {
        finalThreadStatus = 'failed';
        finalThreadError = `Failed at position ${failedAt}: ${message}`;
      }
      break;
    }

    if (tweet.position < tweets.length) {
      const delay = jitter(COOLDOWN_MS);
      console.log(`  Cooldown ${(delay / 1000).toFixed(0)}s before next tweet...`);
      sleep(delay);
    }
  }

  if (!DRY_RUN) {
    if (finalThreadStatus === 'scheduled') {
      db.prepare(`
        UPDATE threads
        SET status = 'scheduled',
            scheduled_at = datetime('now', ?),
            error = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(`+${Math.ceil(FAILURE_COOLDOWN_MS / 60000)} minutes`, finalThreadError, thread.id);
    } else {
      db.prepare(`
        UPDATE threads
        SET status = ?,
            posted_at = CASE WHEN ? = 'posted' THEN datetime('now') ELSE posted_at END,
            error = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(finalThreadStatus, finalThreadStatus, finalThreadError, thread.id);
    }
  }

  const summary = `Done: ${postedCount}/${tweets.length} posted${failedAt ? ` (stopped at ${failedAt}, thread status ${finalThreadStatus})` : ''}`;
  console.log(`\n${summary}`);

  if (JSON_OUTPUT) {
    const latestTweets = db.prepare(`
      SELECT position, tweet_id, status, error
      FROM tweets
      WHERE thread_id = ?
      ORDER BY position ASC
    `).all(thread.id);

    const result = {
      status: finalThreadStatus,
      threadId: thread.id,
      angle: thread.angle,
      totalTweets: tweets.length,
      postedCount,
      failedAt,
      cooldownMs: COOLDOWN_MS,
      retryAttempts: RETRY_ATTEMPTS,
      retryBaseDelayMs: RETRY_BASE_DELAY_MS,
      failureCooldownMs: FAILURE_COOLDOWN_MS,
      error: finalThreadError,
      tweets: latestTweets.map((t) => ({
        position: t.position,
        tweetId: t.tweet_id || null,
        status: t.status,
        error: t.error || null,
        url: t.tweet_id ? `https://x.com/i/status/${t.tweet_id}` : null,
      })),
    };
    console.log(`\n---JSON---\n${JSON.stringify(result, null, 2)}`);
  }

  db.close();
}

main();
