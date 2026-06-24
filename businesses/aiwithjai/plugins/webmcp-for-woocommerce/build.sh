#!/bin/bash
# Build WebMCP for WooCommerce plugin ZIP
# Usage: ./build.sh [version]

set -euo pipefail

VERSION="${1:-$(grep 'Version:' webmcp-for-woocommerce.php | head -1 | sed 's/.*\*\s*Version:\s*\([0-9.]*\).*/\1/')}"
BUILD_DIR="/tmp/webmcp-wc-build"
PLUGIN_SLUG="webmcp-for-woocommerce"
PLUGIN_DIR="${BUILD_DIR}/${PLUGIN_SLUG}"

echo "Building WebMCP for WooCommerce v${VERSION}..."

rm -rf "$BUILD_DIR"
mkdir -p "$PLUGIN_DIR"

# Copy plugin files
cp webmcp-for-woocommerce.php "$PLUGIN_DIR/"
cp uninstall.php "$PLUGIN_DIR/"
cp readme.txt "$PLUGIN_DIR/"

# Copy includes
cp -r includes "$PLUGIN_DIR/"

# Copy docs for dev builds, skip for production
if [[ "${SKIP_DOCS:-}" != "1" ]]; then
  cp -r docs "$PLUGIN_DIR/"
fi

# Remove development artifacts
find "$PLUGIN_DIR" -name '.DS_Store' -delete
find "$PLUGIN_DIR" -name '*.log' -delete

# Generate ZIP
cd "$BUILD_DIR"
zip -r "${PLUGIN_SLUG}-${VERSION}.zip" "$PLUGIN_SLUG" -x "*.git*" "node_modules/*"

echo ""
echo "Done! Built: ${BUILD_DIR}/${PLUGIN_SLUG}-${VERSION}.zip"
echo "Size: $(du -h "${BUILD_DIR}/${PLUGIN_SLUG}-${VERSION}.zip" | cut -f1)"
