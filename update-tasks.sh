#!/bin/bash
# Remove the old blocker and add the new one
sed -i '' -e 's/- \*\*Git snapshotting failing\*\* .*/- \*\*Git snapshotting failing\*\* — `hermes-agent`, `openclaw-dashboard`, `skills\/claw-compactor`, and `workspace\/zoho-mcp-integration\/` are embedded git repositories preventing clean commits. This caused repeated errors overnight./' memory/active-tasks.md
