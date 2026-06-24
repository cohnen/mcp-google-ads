#!/bin/bash
# verify-output.sh — Sub-agent output spot check
# Usage: ./scripts/verify-output.sh <file_path> [expected_section1,section2,...]
# Exit 0 = pass, 1+ = failures found
#
# Three-point verification:
#   1. Does the file exist at the claimed path?
#   2. Does it contain expected content structure?
#   3. Is it non-trivial (not empty, not placeholder)?

set -euo pipefail

FILE_PATH="${1:-}"
EXPECTED_SECTIONS="${2:-}"

USAGE="Usage: $0 <file_path> [expected_section1,section2,...]
Exit codes: 0=pass, 1=fail

Examples:
  $0 /path/to/report.md
  $0 /path/to/report.md 'summary,recommendations,sources'
  $0 /path/to/draft.md 'intro,conclusion'"

if [[ -z "$FILE_PATH" ]]; then
    echo "$USAGE"
    exit 1
fi

FAILURES=0

# Check 1: File exists
if [[ ! -f "$FILE_PATH" ]]; then
    echo "FAIL: File does not exist: $FILE_PATH"
    exit 1
fi
echo "PASS: File exists: $FILE_PATH"

# Check 2: File size (non-trivial)
FILE_SIZE=$(wc -c < "$FILE_PATH" | tr -d ' ')
if [[ "$FILE_SIZE" -lt 50 ]]; then
    echo "FAIL: File is trivially small (${FILE_SIZE} bytes, minimum 50)"
    FAILURES=$((FAILURES + 1))
else
    echo "PASS: File has substance (${FILE_SIZE} bytes)"
fi

# Check 3: Not a placeholder
CONTENT=$(cat "$FILE_PATH")
PLACEHOLDER_PATTERNS=(
    "^# Title$"
    "^TODO$"
    "^PLACEHOLDER$"
    "^Your content here$"
    "^\\[Insert.*\\]$"
    "^<empty>$"
    "^TBD$"
    "^Coming soon$"
)

IS_PLACEHOLDER=0
for pattern in "${PLACEHOLDER_PATTERNS[@]}"; do
    if echo "$CONTENT" | grep -qE "$pattern"; then
        FULL_CONTENT=$(echo "$CONTENT" | tr -d '[:space:]')
        if [[ ${#FULL_CONTENT} -lt 100 ]]; then
            IS_PLACEHOLDER=1
            break
        fi
    fi
done

if [[ "$IS_PLACEHOLDER" -eq 1 ]]; then
    echo "FAIL: File appears to be a placeholder"
    FAILURES=$((FAILURES + 1))
else
    echo "PASS: File is not a placeholder"
fi

# Check 4: Expected sections (if specified)
if [[ -n "$EXPECTED_SECTIONS" ]]; then
    IFS=',' read -ra SECTIONS <<< "$EXPECTED_SECTIONS"
    for section in "${SECTIONS[@]}"; do
        section=$(echo "$section" | xargs)
        if echo "$CONTENT" | grep -qi "$section"; then
            echo "PASS: Contains section/keyword '$section'"
        else
            echo "FAIL: Missing expected section/keyword '$section'"
            FAILURES=$((FAILURES + 1))
        fi
    done
fi

# Summary
echo ""
if [[ "$FAILURES" -eq 0 ]]; then
    echo "RESULT: ALL CHECKS PASSED"
    exit 0
else
    echo "RESULT: ${FAILURES} CHECK(S) FAILED"
    exit 1
fi
