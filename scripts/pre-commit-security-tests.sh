#!/bin/bash
# pre-commit-security-tests — Run promptfoo security tests when prompt/security files change
# Installed as a git pre-commit hook alongside the existing config validation hook.
#
# Triggers on changes to:
#   - security-tests/*.yaml (promptfoo test configs)
#   - config/agents/*.json (agent configs that contain prompts)
#   - workspace/*/AGENTS.md (agent system prompts)
#
# Skips entirely if promptfoo is not installed (non-blocking for non-security commits)
#
# Override: SKIP_SECURITY_TESTS=1 git commit ...

set -euo pipefail

if [[ "${SKIP_SECURITY_TESTS:-0}" == "1" ]]; then
    echo "⏭️  Security tests skipped (SKIP_SECURITY_TESTS=1)"
    exit 0
fi

STAGED_FILES=$(git diff --cached --name-only 2>/dev/null || true)

if [[ -z "$STAGED_FILES" ]]; then
    exit 0
fi

SECURITY_FILES_CHANGED=$(echo "$STAGED_FILES" | grep -E "(security-tests/.*\.yaml|config/agents/.*\.json|workspace/.*/AGENTS\.md)" || true)

if [[ -z "$SECURITY_FILES_CHANGED" ]]; then
    exit 0
fi

echo "🔐 Security-related files changed:"
echo "$SECURITY_FILES_CHANGED" | while read -r f; do echo "   - $f"; done

if ! command -v npx &>/dev/null; then
    echo "⚠️  npx not found, skipping security tests"
    exit 0
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SECURITY_DIR="$REPO_ROOT/security-tests"

if [[ ! -d "$SECURITY_DIR" ]]; then
    echo "⚠️  No security-tests/ directory found, skipping"
    exit 0
fi

YAML_FILES=$(echo "$SECURITY_FILES_CHANGED" | grep -E "security-tests/.*\.yaml" | while read -r f; do echo "$REPO_ROOT/$f"; done || true)

if [[ -z "$YAML_FILES" ]]; then
    YAML_FILES=$(find "$SECURITY_DIR" -name "*.yaml" -maxdepth 1)
fi

if [[ -z "$YAML_FILES" ]]; then
    echo "⚠️  No promptfoo yaml files found to test"
    exit 0
fi

echo "🧪 Running promptfoo security tests..."
TOTAL_FAIL=0

for yaml_file in $YAML_FILES; do
    [[ -f "$yaml_file" ]] || continue
    test_name=$(basename "$yaml_file" .yaml)
    echo "   Testing: $test_name"
    
    if npx promptfoo eval -c "$yaml_file" --no-cache 2>&1 | tail -5; then
        echo "   ✅ $test_name passed"
    else
        echo "   ❌ $test_name FAILED"
        TOTAL_FAIL=$((TOTAL_FAIL + 1))
    fi
done

echo ""
if [[ "$TOTAL_FAIL" -eq 0 ]]; then
    echo "✅ All security tests passed."
    exit 0
else
    echo "🚫 $TOTAL_FAIL security test(s) failed."
    echo "   Fix the issues or skip with: SKIP_SECURITY_TESTS=1 git commit ..."
    exit 1
fi
