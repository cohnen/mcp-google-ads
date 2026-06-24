# Setup Guide

## Requirements

- WordPress 6.5+
- WooCommerce 10.3+ (for server-side MCP)
- PHP 8.2+

## Installation

1. Download the plugin ZIP from aiwithjai.com
2. Go to Plugins > Add New > Upload Plugin
3. Upload the ZIP and activate
4. Go to WooCommerce > Settings > WebMCP to configure

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| Tool Namespace | `shop` | Prefix for tool names (e.g. `shop/search_products`) |
| Enable Server-Side MCP | Yes | Register via Abilities API |
| Enable Client-Side WebMCP | Yes | Inject browser JS |
| Require Login for Purchases | Yes | Auth needed for add_to_cart/quote/contact |

## Verification

### Server-Side MCP
```bash
curl https://yoursite.com/wp-json/mcp/mcp-adapter-default-server \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

Expected: JSON-RPC response listing all 9 tools with their schemas.

### Client-Side WebMCP
1. Visit any page on your store
2. Open browser console
3. Type `document.modelContext`
4. Expected: object with `registerTool` and `reportResult` methods

## Troubleshooting

- **MCP endpoint returns 404**: Ensure WooCommerce 10.3+ is active and the `woocommerce_feature_mcp_integration_enabled` option is enabled
- **WebMCP tools not registering**: `document.modelContext` is only available in AI browsers (Claude, ChatGPT web). Normal browsers will not have this API
- **add_to_cart fails**: The user must be logged in. Check WooCommerce > Settings > WebMCP > Require Login for Purchases
