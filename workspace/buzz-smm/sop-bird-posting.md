# SOP: Posting Threads via Bird CLI

## Prerequisites
- Bird CLI installed: `~/.local/bin/bird-authed`
- Auth configured: `~/.config/bird/auth.env`
- Verify: `~/.local/bin/bird-authed whoami` (should show @AIwithJai)

## Step 1: Draft the Thread
- Write each tweet as a separate block
- Max 280 chars per tweet (count with `echo -n "text" | wc -c`)
- No em dashes. Ever. Use periods or restructure.
- Follow Jai's voice: short sentences, conversational, no hashtags, no jargon

## Step 2: Post First Tweet
```bash
~/.local/bin/bird-authed tweet "First tweet text here" 2>&1
```
- Capture the tweet ID from the output URL (e.g., `https://x.com/i/status/2052086933447188805` -> ID is `2052086933447188805`)

## Step 3: Post Replies (Thread)
```bash
~/.local/bin/bird-authed reply "<previous_tweet_id>" "Reply text here" 2>&1
```
- Chain: each reply uses the ID of the previous reply, not the root tweet
- Escape inner quotes with backslash: `\"text\"`

## Step 4: Handle Errors
| Error | Meaning | Fix |
|-------|---------|-----|
| `Authorization: needs to be shorter (186)` | Over 280 chars | Shorten the tweet |
| `Rate limit exceeded` | Too many posts | Wait 15 min, retry |

## Step 5: Confirm & Update
- Share thread URL in Discord
- Update draft file status from DRAFT to POSTED with URL

## Lessons Learned (2026-05-06)
1. **280 char limit is strict.** X counts ALL characters including newlines. Count before posting.
2. **Error 186 = too long.** Even 283 chars fails. Keep well under 280.
3. **Chain reply IDs.** Each reply must reference the PREVIOUS reply ID, not the root tweet.
4. **bird uses `tweet` not `post`.** Command is `bird tweet`, `bird reply`, `bird read`.
5. **No em dashes.** This is in the voice profile. Periods or restructure. Always.
6. **Show full draft in Discord** before asking for approval. File paths are useless on mobile.
7. **Explain who/what clearly.** If multiple companies are involved in a story, state the relationship upfront.

## X API v2 Fallback (When Bird CLI Gets 226)

Bird CLI uses session cookies which trigger automation detection on replies. When you get error 226, **stop retrying immediately** (rapid retries make it worse). Switch to X API v2 with OAuth 1.0a.

### Credentials
Located in `/Users/clawdbot/clawd/.env`:
- `TWITTER_API_KEY`
- `TWITTER_API_SECRET`
- `TWITTER_ACCESS_TOKEN`
- `TWITTER_ACCESS_TOKEN_SECRET`

### Posting Method (Node.js)
```javascript
const crypto = require('crypto');
const https = require('https');
const fs = require('fs');

// Load .env
const env = {};
fs.readFileSync('/Users/clawdbot/clawd/.env', 'utf8').split('\n').forEach(l => {
  if (l.includes('=') && !l.startsWith('#')) {
    const [k, ...v] = l.split('=');
    env[k.trim()] = v.join('=').trim().replace(/^["']|["']$/g, '');
  }
});

function oauthHeader(method, url) {
  const params = {
    oauth_consumer_key: env.TWITTER_API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: env.TWITTER_ACCESS_TOKEN,
    oauth_version: '1.0',
  };
  const paramStr = Object.keys(params).sort()
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
  const base = `${method.toUpperCase()}&${encodeURIComponent(url)}&${encodeURIComponent(paramStr)}`;
  const key = `${encodeURIComponent(env.TWITTER_API_SECRET)}&${encodeURIComponent(env.TWITTER_ACCESS_TOKEN_SECRET)}`;
  params.oauth_signature = crypto.createHmac('sha1', key).update(base).digest('base64');
  return 'OAuth ' + Object.keys(params).sort()
    .map(k => `${encodeURIComponent(k)}="${encodeURIComponent(params[k])}"`).join(', ');
}

// Post tweet
const body = JSON.stringify({ text: 'Your tweet text' });
const req = https.request('https://api.twitter.com/2/tweets', {
  method: 'POST',
  headers: { 'Authorization': oauthHeader('POST', 'https://api.twitter.com/2/tweets'), 'Content-Type': 'application/json' },
}, res => {
  let d = ''; res.on('data', c => d += c);
  res.on('end', () => console.log(res.statusCode, d));
});
req.write(body); req.end();
```

### Post a Reply (Thread)
Same as above but body includes `reply` field:
```javascript
const body = JSON.stringify({
  text: 'Reply text',
  reply: { in_reply_to_tweet_id: 'PREVIOUS_TWEET_ID' }
});
```

### Thread Cooldown
- 45 seconds between replies is sufficient via API
- No 226 errors observed with OAuth 1.0a
- API returns 201 on success with `{ data: { id: "..." } }`

### Decision Tree
1. Single tweet? Bird CLI (`bird tweet "text"`)
2. Thread? X API v2 directly (skip bird, avoid 226 on replies)
3. Bird hits 226? Stop retrying. Switch to API. Don't wait for bird to unblock.
4. Search/reading? Bird CLI works fine (`bird search`, `bird news`, `bird read`)

## Lessons Learned (2026-05-10)
1. **Bird CLI 226 on replies is persistent.** Rapid retries make it worse. Don't waste time retrying bird for threads.
2. **X API v2 OAuth 1.0a is reliable for threads.** No automation detection. 45s cooldown is plenty.
3. **Chain reply IDs correctly.** Each reply uses the ID of the previous reply (not root).
4. **Newlines in tweet text work fine** via API (JSON string with `\n`).
5. **API returns tweet ID on success** (status 201). Capture it for the next reply.

## Scheduling
Use `kimaki send --session <id> --prompt '...' --send-at '<UTC_time>'` to schedule posts. The scheduled session will need to read the draft and execute bird commands itself.
