#!/usr/bin/env bash
# social-status.sh — Check @AIwithJai posting status, streak, and idea dumps
# Used by the 6:05am consistency cron
#
# Usage: social-status.sh [check|record-dump]
#   check        — report current streak, scheduled posts, idea dumps (default)
#   record-dump  — record an idea dump (reads from stdin or --url/--type flags)

set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/bin:/bin:$PATH"

DB="/Users/clawdbot/clawd/businesses/aiwithjai/social/social.db"
ACTION="${1:-check}"

case "$ACTION" in
    check)
        # Current streak
        STREAK=$(sqlite3 "$DB" "
            SELECT COALESCE(MAX(streak_days), 0) 
            FROM streaks 
            WHERE date <= date('now') 
            ORDER BY date DESC 
            LIMIT 1
        " 2>/dev/null || echo "0")
        
        # Last post date
        LAST_POST=$(sqlite3 "$DB" "
            SELECT COALESCE(MAX(date), 'never') 
            FROM streaks 
            WHERE posts_count > 0
        " 2>/dev/null || echo "never")
        
        # Pending idea dumps
        PENDING_DUMPS=$(sqlite3 "$DB" "
            SELECT COUNT(*) FROM idea_dumps WHERE status = 'pending'
        " 2>/dev/null || echo "0")
        
        # Drafts awaiting review
        PENDING_DRAFTS=$(sqlite3 "$DB" "
            SELECT COUNT(*) FROM drafts WHERE status = 'draft'
        " 2>/dev/null || echo "0")
        
        # Scheduled posts in next 48h
        SCHEDULED_48H=$(sqlite3 "$DB" "
            SELECT COUNT(*) FROM scheduled 
            WHERE status = 'scheduled' 
            AND scheduled_at <= datetime('now', '+48 hours')
        " 2>/dev/null || echo "0")
        
        # Days since last post
        DAYS_SINCE=99
        if [[ "$LAST_POST" != "never" ]]; then
            DAYS_SINCE=$(python3 -c "
from datetime import date
d = date.fromisoformat('$LAST_POST')
print((date.today() - d).days)
" 2>/dev/null || echo "99")
        fi
        
        # Output as JSON for the cron agent
        python3 -c "
import json
print(json.dumps({
    'streak': $STREAK,
    'last_post_date': '$LAST_POST',
    'days_since_post': $DAYS_SINCE,
    'pending_idea_dumps': $PENDING_DUMPS,
    'pending_drafts': $PENDING_DRAFTS,
    'scheduled_next_48h': $SCHEDULED_48H,
    'needs_draft': $DAYS_SINCE > 1 and $SCHEDULED_48H == 0
}, indent=2))
"
        ;;
        
    record-dump)
        shift
        TYPE="thought"
        URL=""
        TEXT=""
        
        while [[ $# -gt 0 ]]; do
            case "$1" in
                --type) TYPE="$2"; shift 2 ;;
                --url) URL="$2"; shift 2 ;;
                --text) TEXT="$2"; shift 2 ;;
                *) TEXT="$1"; shift ;;
            esac
        done
        
        # If no text provided, read from stdin
        if [[ -z "$TEXT" ]]; then
            TEXT=$(cat)
        fi
        
        sqlite3 "$DB" "
            INSERT INTO idea_dumps (type, url, raw_text, status) 
            VALUES ('$TYPE', '${URL:-}', '$(echo "$TEXT" | sed "s/'/''/g")', 'pending')
        "
        echo "Idea dump recorded (type=$TYPE)"
        ;;
        
    *)
        echo "Unknown action: $ACTION" >&2
        echo "Usage: social-status.sh [check|record-dump]" >&2
        exit 1
        ;;
esac
