#!/bin/bash
# Post a tweet to @AIwithJai account via bird CLI
# Usage:
#   ./post-aiwithjai.sh           → posts TWEET1 from pending draft (default)
#   ./post-aiwithjai.sh 2         → posts TWEET2 from pending draft  
#   ./post-aiwithjai.sh "text"    → posts literal text

BIRD_AUTH="16dfd5eaf636980f73c0dfd602df8fea26e63feb"
BIRD_CT0="a3b15922b77da31a57fd003b3bc7e769c2617235113ea68327d336244473c5aad91e0519bba46817e37f1c8f4ab87ad8269d82859533da53da252b7fb7d3872f8fe0cb755b0f0507cb1f5ccca936189d"
PENDING_DRAFT="/Users/clawdbot/clawd/shared-brain/aiwithjai-pending-draft.md"

# Get tweet text based on argument
if [[ "$1" =~ ^[1-5]$ ]]; then
    # Numbered variant — extract TWEETn block
    VARIANT="$1"
    TWEET=$(awk -v var="TWEET${VARIANT}:" '$0 ~ var {found=1; sub(var,""); gsub(/^[[:space:]]+|[[:space:]]+$/,""); if(found && /^TWEET[0-9]:/) exit; if(found) print}' "$PENDING_DRAFT")
elif [ -n "$1" ]; then
    # Literal text passed
    TWEET="$1"
else
    # Default: TWEET1
    TWEET=$(awk -v var="TWEET1:" '$0 ~ var {found=1; sub(var,""); gsub(/^[[:space:]]+|[[:space:]]+$/,""); if(found && /^TWEET[0-9]:/) exit; if(found) print}' "$PENDING_DRAFT")
fi

if [ -z "$TWEET" ]; then
    echo "ERROR: No tweet text found (variant: ${1:-default})"
    exit 1
fi

echo "Posting to @AIwithJai..."
echo "---"
echo "$TWEET"
echo "---"

bird tweet "$TWEET" \
    --auth-token "$BIRD_AUTH" \
    --ct0 "$BIRD_CT0"

STATUS=$?

if [ $STATUS -eq 0 ]; then
    echo "SUCCESS: Tweet posted"
    rm -f "$PENDING_DRAFT"
else
    echo "ERROR: Failed to post tweet (exit $STATUS)"
    exit $STATUS
fi
