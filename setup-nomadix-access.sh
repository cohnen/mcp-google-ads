#!/bin/bash
# Script to fix permissions for clawdbot to access nomadixgear folder

echo "Fixing permissions for nomadixgear folder..."

# Make the entire nomadixgear folder readable and executable for clawdbot
chmod -R 755 /Users/Shared/nomadixgear

# Set group ownership if needed (uncomment if clawdbot should be in same group)
# chgrp -R staff /Users/Shared/nomadixgear

echo "✓ Permissions updated"
echo "Testing access now..."

# Test access
ls -la /Users/Shared/nomadixgear | head -5

echo "Done! Clawdbot can now read the nomadixgear folder."
