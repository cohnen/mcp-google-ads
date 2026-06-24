#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-$HOME/aiwithjai-starter-agents}"
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Installing Ai With Jai premade starter agents to: $TARGET"
mkdir -p "$TARGET" "$TARGET/agents" "$TARGET/config" "$TARGET/discord" "$TARGET/memory" "$TARGET/scripts"

cp "$SRC_DIR/bootstrap/AGENTS.md" "$TARGET/AGENTS.md"
cp "$SRC_DIR/bootstrap/MEMORY.md" "$TARGET/MEMORY.md"
cp "$SRC_DIR/bootstrap/TASKS.md" "$TARGET/TASKS.md"
cp "$SRC_DIR/agents/"*.json "$TARGET/agents/"
cp "$SRC_DIR/discord/channel-map.json" "$TARGET/discord/channel-map.json"
cp "$SRC_DIR/discord/setup-checklist.md" "$TARGET/discord/setup-checklist.md"
cp "$SRC_DIR/config/opencode.template.json" "$TARGET/opencode.json"
cp "$SRC_DIR/config/kimaki.env.example" "$TARGET/.env.example"
cp "$SRC_DIR/inkstone/seed-memory.jsonl" "$TARGET/memory/seed-memory.jsonl"

cat > "$TARGET/README.md" <<'EOF'
# Installed Ai With Jai Starter Agents

Run:

    kimaki --gateway

Then create/map Discord channels using discord/channel-map.json and choose the matching agent with /agent in each channel.

Seed memory lives at memory/seed-memory.jsonl.
EOF

echo "Installed. Next: cd $TARGET && kimaki --gateway"
