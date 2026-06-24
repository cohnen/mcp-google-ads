#!/bin/bash
# Post Cerebras OpenAI Rental thread via xurl
# 10 tweets, 10s delay between each

XURL="/Users/clawdbot/.local/bin/xurl"

TWEETS=(
"OpenAI just signed a \$20B chip deal with Cerebras.

They're also designing custom silicon with Broadcom.

One of these is the long-term play."

"The Cerebras deal gives OpenAI immediate inference capacity. Fast tokens, cheap throughput, a real alternative to Nvidia GPUs right now.

Wall Street sees this and values Cerebras at \$35B."

"But here's what the bull case doesn't mention.

OpenAI has been co-designing custom AI chips with Broadcom for over a year.

Their own silicon. Built to their own specs. For their own models."

"The Cerebras contract is a bridge. A very expensive, very fast bridge. But a bridge."

"Think about it from Sam Altman's perspective.

Why would you permanently depend on a third-party chip company when you're the most valuable AI company on earth?"

"You wouldn't. You'd lease the best available compute while you build the thing that replaces it."

"This is the same playbook Google used.

They bought Nvidia GPUs by the thousands. Then built TPU.

Amazon did it too. Trainium replaced their Nvidia dependency."

"OpenAI is following the exact same path.

Cerebras gets them to 2027, maybe 2028. Then Broadcom silicon takes over."

"The question for Cerebras investors isn't whether the chip is good.

It's whether they have a Plan B when their biggest customer becomes their biggest competitor."

"Because \$20B sounds like a marriage.

But OpenAI is already filing for divorce."
)

# Post first tweet
echo "Posting tweet 1..."
RESPONSE=$($XURL post "${TWEETS[0]}" 2>&1)
echo "$RESPONSE"

# Extract tweet ID - try multiple paths
TWEET_ID=$(echo "$RESPONSE" | python3 -c "
import json, sys
data = json.load(sys.stdin)
# Try different response structures
tid = data.get('data', {}).get('id')
if not tid:
    tid = data.get('data', {}).get('create_tweet', {}).get('tweet_result', {}).get('result', {}).get('rest_id')
if not tid:
    tid = data.get('data', {}).get('create_tweet', {}).get('tweet_id')
if not tid:
    # Search for any id field
    for key in ['id', 'tweet_id']:
        if key in str(data):
            import re
            match = re.search(r'\"(?:id|rest_id)\":\s*\"?(\d+)\"?', str(data))
            if match:
                tid = match.group(1)
                break
print(tid or 'FAILED')
" 2>/dev/null)

if [ "$TWEET_ID" = "FAILED" ] || [ -z "$TWEET_ID" ]; then
    echo "ERROR: Could not extract tweet ID from response"
    exit 1
fi

echo "Tweet 1 posted. ID: $TWEET_ID"
echo "URL: https://x.com/AIwithJai/status/$TWEET_ID"
echo ""
sleep 10

# Post replies 2-10
for i in 1 2 3 4 5 6 7 8 9; do
    TWEET_NUM=$((i + 1))
    echo "Posting tweet $TWEET_NUM (reply to $TWEET_ID)..."
    RESPONSE=$($XURL reply "$TWEET_ID" "${TWEETS[$i]}" 2>&1)
    
    NEW_ID=$(echo "$RESPONSE" | python3 -c "
import json, sys
data = json.load(sys.stdin)
tid = data.get('data', {}).get('id')
if not tid:
    tid = data.get('data', {}).get('create_tweet', {}).get('tweet_result', {}).get('result', {}).get('rest_id')
if not tid:
    tid = data.get('data', {}).get('create_tweet', {}).get('tweet_id')
if not tid:
    import re
    match = re.search(r'\"(?:id|rest_id)\":\s*\"?(\d+)\"?', str(data))
    if match:
        tid = match.group(1)
print(tid or 'FAILED')
" 2>/dev/null)
    
    if [ "$NEW_ID" = "FAILED" ] || [ -z "$NEW_ID" ]; then
        echo "WARNING: Could not extract reply ID, continuing with previous ID"
    else
        TWEET_ID="$NEW_ID"
    fi
    
    echo "Tweet $TWEET_NUM posted. ID: $TWEET_ID"
    echo ""
    
    if [ $i -lt 9 ]; then
        sleep 10
    fi
done

echo ""
echo "=== THREAD COMPLETE ==="
echo "First tweet: https://x.com/AIwithJai/status/$(echo "$RESPONSE" | head -1)"
