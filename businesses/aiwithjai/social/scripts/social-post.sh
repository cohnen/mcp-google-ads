#!/usr/bin/env bash
# social-post.sh — Post a thread to X via bird CLI
# Usage: social-post.sh <thread_file> [cta_file] [reply_to_tweet_id]
# 
# thread_file: file with --- separated tweets
# cta_file: optional file with the CTA reply tweet
# reply_to_tweet_id: optional, reply to this tweet ID
#
# Exit codes:
#   0 = success
#   1 = usage error
#   2 = bird CLI error
#   3 = auth error

set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/bin:/bin:$PATH"

THREAD_FILE="${1:-}"
CTA_FILE="${2:-}"
REPLY_TO="${3:-}"

if [[ -z "$THREAD_FILE" ]]; then
    echo "Usage: social-post.sh <thread_file> [cta_file] [reply_to_tweet_id]" >&2
    exit 1
fi

if [[ ! -f "$THREAD_FILE" ]]; then
    echo "ERROR: Thread file not found: $THREAD_FILE" >&2
    exit 1
fi

# Load auth
AUTH_TOKEN=""
CT0=""
if [[ -f /Users/clawdbot/clawd/.env ]]; then
    while IFS='=' read -r key val; do
        [[ -z "$key" || "$key" == \#* ]] && continue
        val="${val#\"}" val="${val%\"}"
        case "$key" in
            AUTH_TOKEN) AUTH_TOKEN="$val" ;;
            CT0) CT0="$val" ;;
        esac
    done < /Users/clawdbot/clawd/.env
fi

if [[ -z "$AUTH_TOKEN" || -z "$CT0" ]]; then
    echo "ERROR: AUTH_TOKEN or CT0 not found in /Users/clawdbot/clawd/.env" >&2
    exit 3
fi

# Split thread into individual tweets
TWEET_FILES=()
TWEET_NUM=0
CURRENT_TWEET=""

while IFS= read -r line; do
    if [[ "$line" == "---" ]]; then
        if [[ -n "$CURRENT_TWEET" ]]; then
            TWEET_NUM=$((TWEET_NUM + 1))
            TWEET_FILE="/tmp/social-post-tweet-${TWEET_NUM}.txt"
            echo "$CURRENT_TWEET" | sed '/^$/d; /^[[:space:]]*$/d' > "$TWEET_FILE"
            # Remove leading/trailing blank lines
            TWEET_FILES+=("$TWEET_FILE")
            CURRENT_TWEET=""
        fi
    else
        CURRENT_TWEET="${CURRENT_TWEET}
${line}"
    fi
done < "$THREAD_FILE"

# Don't forget the last tweet
if [[ -n "$CURRENT_TWEET" ]]; then
    TWEET_NUM=$((TWEET_NUM + 1))
    TWEET_FILE="/tmp/social-post-tweet-${TWEET_NUM}.txt"
    echo "$CURRENT_TWEET" | sed '/^$/d; /^[[:space:]]*$/d' > "$TWEET_FILE"
    TWEET_FILES+=("$TWEET_FILE")
fi

if [[ ${#TWEET_FILES[@]} -eq 0 ]]; then
    echo "ERROR: No tweets found in thread file" >&2
    exit 1
fi

echo "Posting thread: ${#TWEET_FILES[@]} tweets"

# Post first tweet
FIRST_TWEET_FILE="${TWEET_FILES[0]}"
FIRST_TEXT=$(cat "$FIRST_TWEET_FILE")

echo "Tweet 1: ${FIRST_TEXT:0:80}..."

FIRST_RESULT=$(bird --auth-token "$AUTH_TOKEN" --ct0 "$CT0" --plain tweet "$FIRST_TEXT" 2>&1) || {
    echo "ERROR posting tweet 1: $FIRST_RESULT" >&2
    exit 2
}

# Extract tweet ID from bird output
FIRST_TWEET_ID=$(echo "$FIRST_RESULT" | grep -oE '[0-9]{15,}' | tail -1)

if [[ -z "$FIRST_TWEET_ID" ]]; then
    echo "ERROR: Could not extract tweet ID from first post" >&2
    echo "Raw output: $FIRST_RESULT" >&2
    exit 2
fi

FIRST_TWEET_URL="https://x.com/AIwithJai/status/$FIRST_TWEET_ID"
echo "Tweet 1 posted: $FIRST_TWEET_URL"

# Post remaining tweets as replies to the first
PREV_TWEET_ID="$FIRST_TWEET_ID"
for i in $(seq 1 $((${#TWEET_FILES[@]} - 1))); do
    TWEET_FILE="${TWEET_FILES[$i]}"
    TWEET_TEXT=$(cat "$TWEET_FILE")
    
    echo "Tweet $((i+1)): ${TWEET_TEXT:0:80}... (replying to $PREV_TWEET_ID)"
    
    RESULT=$(bird --auth-token "$AUTH_TOKEN" --ct0 "$CT0" --plain reply "$PREV_TWEET_ID" "$TWEET_TEXT" 2>&1) || {
        echo "WARNING: Failed to post tweet $((i+1)): $RESULT" >&2
        echo "Continuing with remaining tweets..."
        continue
    }
    
    TWEET_ID=$(echo "$RESULT" | grep -oE '[0-9]{15,}' | tail -1)
    if [[ -n "$TWEET_ID" ]]; then
        PREV_TWEET_ID="$TWEET_ID"
        echo "Tweet $((i+1)) posted: https://x.com/AIwithJai/status/$TWEET_ID"
    fi
    
    # Small delay between tweets to avoid rate limits
    sleep 2
done

# Post CTA reply if provided
if [[ -n "$CTA_FILE" && -f "$CTA_FILE" ]]; then
    CTA_TEXT=$(cat "$CTA_FILE")
    echo "CTA reply: ${CTA_TEXT:0:80}... (replying to $FIRST_TWEET_ID)"
    
    CTA_RESULT=$(bird --auth-token "$AUTH_TOKEN" --ct0 "$CT0" --plain reply "$FIRST_TWEET_ID" "$CTA_TEXT" 2>&1) || {
        echo "WARNING: Failed to post CTA reply: $CTA_RESULT" >&2
    }
    
    CTA_ID=$(echo "$CTA_RESULT" | grep -oE '[0-9]{15,}' | tail -1)
    if [[ -n "$CTA_ID" ]]; then
        echo "CTA reply posted: https://x.com/AIwithJai/status/$CTA_ID"
    fi
fi

# Record in database
DB_PATH="/Users/clawdbot/clawd/businesses/aiwithjai/social/social.db"
if [[ -f "$DB_PATH" ]]; then
    sqlite3 "$DB_PATH" "INSERT INTO scheduled (draft_id, platform, scheduled_at, posted_at, post_url, post_id, status) VALUES (NULL, 'x', datetime('now'), datetime('now'), '$FIRST_TWEET_URL', '$FIRST_TWEET_ID', 'posted');" 2>/dev/null || true
    
    # Update streak
    TODAY=$(date +%Y-%m-%d)
    sqlite3 "$DB_PATH" "
        INSERT INTO streaks (date, posts_count, post_urls, streak_days) 
        VALUES ('$TODAY', 1, '[\"$FIRST_TWEET_URL\"]', 
            COALESCE((SELECT streak_days FROM streaks WHERE date < '$TODAY' ORDER BY date DESC LIMIT 1), 0) + 1)
        ON CONFLICT(date) DO UPDATE SET 
            posts_count = posts_count + 1,
            post_urls = post_urls;
    " 2>/dev/null || true
fi

echo ""
echo "=== THREAD POSTED SUCCESSFULLY ==="
echo "First tweet: $FIRST_TWEET_URL"
echo "Total tweets: ${#TWEET_FILES[@]}"
echo "CTA: $([ -n "$CTA_FILE" ] && echo "yes" || echo "no")"

# Cleanup temp files
rm -f /tmp/social-post-tweet-*.txt

exit 0
