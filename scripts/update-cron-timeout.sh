#!/bin/bash
# Update cron job timeout

JOB_NAME="Self-Recovery Check"
NEW_TIMEOUT=90
CRON_FILE="$HOME/.openclaw/cron/jobs.json"

echo "Updating $JOB_NAME timeout to ${NEW_TIMEOUT}s..."

jq "(.jobs[] | select(.name == \"$JOB_NAME\")).payload.timeoutSeconds = $NEW_TIMEOUT" "$CRON_FILE" > /tmp/jobs-new.json

mv /tmp/jobs-new.json "$CRON_FILE"

echo "Done. New timeout: $NEW_TIMEOUT seconds"
echo "Please verify: cat $CRON_FILE | jq '.jobs[] | select(.name == \"$JOB_NAME\") | .payload.timeoutSeconds'"
