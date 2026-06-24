#!/usr/bin/env bash
set -euo pipefail

# AI Employee Health Check
# Usage: ./health-check.sh [agent-url]
# Default agent URL: http://localhost:3000

AGENT_URL="${1:-http://localhost:3000}"
TIMEOUT=10

echo "AI Employee Health Check"
echo "Agent URL: $AGENT_URL"
echo "Time: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "---"

# Check 1: Agent is responding
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time "$TIMEOUT" "${AGENT_URL}/health" 2>/dev/null) || HTTP_CODE="000"

if [[ "$HTTP_CODE" == "200" ]]; then
  echo "✅ Agent responding (HTTP 200)"
  HEALTH_DATA=$(curl -s --max-time "$TIMEOUT" "${AGENT_URL}/health" 2>/dev/null)
  echo "   Status: $(echo "$HEALTH_DATA" | grep -o '"status":"[^"]*"' || echo 'unknown')"
  echo "   Uptime: $(echo "$HEALTH_DATA" | grep -o '"uptime":"[^"]*"' || echo 'unknown')"
elif [[ "$HTTP_CODE" == "000" ]]; then
  echo "❌ Agent unreachable (connection failed)"
else
  echo "⚠️  Agent returned HTTP $HTTP_CODE"
fi

# Check 2: Kill switch status
KILL_STATUS=$(curl -s --max-time "$TIMEOUT" "${AGENT_URL}/kill-status" 2>/dev/null) || KILL_STATUS="unknown"
if echo "$KILL_STATUS" | grep -q '"active":false\|"active": false'; then
  echo "✅ Kill switch: inactive (agent running)"
elif echo "$KILL_STATUS" | grep -q '"active":true\|"active": true'; then
  echo "🚨 Kill switch: ACTIVE (agent paused)"
else
  echo "⚠️  Kill switch: status unknown"
fi

# Check 3: Error rate (from last hour)
METRICS=$(curl -s --max-time "$TIMEOUT" "${AGENT_URL}/metrics?window=1h" 2>/dev/null) || METRICS=""
if [[ -n "$METRICS" ]]; then
  ERROR_COUNT=$(echo "$METRICS" | grep -o '"error_count":[0-9]*' | grep -o '[0-9]*' || echo "0")
  TOTAL_COUNT=$(echo "$METRICS" | grep -o '"total_operations":[0-9]*' | grep -o '[0-9]*' || echo "1")
  if [[ "$TOTAL_COUNT" -gt 0 ]]; then
    ERROR_RATE=$((ERROR_COUNT * 100 / TOTAL_COUNT))
    if [[ "$ERROR_RATE" -lt 10 ]]; then
      echo "✅ Error rate: ${ERROR_RATE}% (${ERROR_COUNT}/${TOTAL_COUNT})"
    elif [[ "$ERROR_RATE" -lt 30 ]]; then
      echo "⚠️  Error rate: ${ERROR_RATE}% (${ERROR_COUNT}/${TOTAL_COUNT}) — elevated"
    else
      echo "🚨 Error rate: ${ERROR_RATE}% (${ERROR_COUNT}/${TOTAL_COUNT}) — CRITICAL"
    fi
  fi
else
  echo "⚠️  Metrics endpoint unavailable"
fi

# Check 4: Environment
if [[ -f .env ]]; then
  echo "✅ .env file found"
  KEY_COUNT=$(grep -c '=' .env 2>/dev/null || echo "0")
  echo "   Configured vars: $KEY_COUNT"
else
  echo "⚠️  No .env file found"
fi

# Check 5: Inkstone memory
INKSTONE_CHECK=$(inkstone status 2>/dev/null) || INKSTONE_CHECK=""
if [[ -n "$INKSTONE_CHECK" ]]; then
  echo "✅ Inkstone memory: connected"
else
  echo "⚠️  Inkstone memory: not connected (run 'inkstone mcp --db ./memory/inkstone.db')"
fi

echo "---"
echo "Health check complete: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
