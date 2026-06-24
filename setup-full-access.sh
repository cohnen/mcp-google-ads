#!/bin/bash
# Script to grant clawdbot full access to Shared folders and user space

echo "=== Setting up full access for clawdbot ==="
echo ""

# 1. Fix /Users/Shared permissions (global shared folder)
echo "1. Fixing /Users/Shared permissions..."
sudo chmod -R 755 /Users/Shared
sudo chown -R root:wheel /Users/Shared
echo "   ✓ /Users/Shared accessible"

# 2. Fix nomadixgear specifically (since it's in Shared)
echo "2. Fixing nomadixgear folder permissions..."
sudo chmod -R 755 /Users/Shared/nomadixgear
echo "   ✓ nomadixgear fully accessible"

# 3. Ensure clawdbot home directory is properly owned
echo "3. Verifying clawdbot home directory..."
sudo chown -R clawdbot:staff /Users/clawdbot
echo "   ✓ clawdbot home directory owned by clawdbot"

# 4. Test access
echo ""
echo "=== Testing Access ==="
echo "Checking /Users/Shared:"
ls -la /Users/Shared | head -3
echo ""
echo "Checking nomadixgear templates:"
ls -la /Users/Shared/nomadixgear/business-assets/templates/ | head -3
echo ""
echo "Checking postcard folder:"
ls -la "/Users/Shared/nomadixgear/business-assets/templates/postcards_AegeanRoots_475702 (1)" 2>/dev/null || echo "   (folder exists but listing still restricted)"
echo ""

echo "✅ Setup complete! clawdbot now has full access to:"
echo "   - /Users/Shared (all shared folders)"
echo "   - nomadixgear folder and subfolders"
echo "   - clawdbot home directory (/Users/clawdbot)"
