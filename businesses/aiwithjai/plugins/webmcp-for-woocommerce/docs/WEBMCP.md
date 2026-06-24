# Client-Side WebMCP

WebMCP (Web Model Context Protocol) allows AI agents browsing your website to interact with your store directly in the browser. This plugin injects JavaScript that registers shopping tools via `document.modelContext.registerTool()`.

## How It Works

When an AI agent (Claude browser, ChatGPT with web search, Perplexity) visits your store:

1. The plugin injects a `<script>` via `wp_add_inline_script`
2. The script checks for `document.modelContext` (the WebMCP API)
3. If present, it registers all 9 tools with their schemas and execute handlers
4. The AI agent can then call these tools while browsing your site

## Tool Namespace

By default, tools are namespaced as `shop/search_products`, `shop/get_product_details`, etc. You can change this in WooCommerce > Settings > WebMCP > Tool Namespace.

## API Endpoints Used

The client-side JS uses WooCommerce REST API endpoints:

| Endpoint | Used By |
|----------|---------|
| `wc/v3/products` | search_products, find_by_use_case |
| `wc/v3/products/{id}` | get_product_details, compare_products, get_pricing, get_tech_specs, request_quote |
| `wc/store/cart/add-item` | add_to_cart |

## Authentication

- **Read tools**: Public, no auth needed
- **Action tools**: Require a logged-in customer session (WP nonce-based auth)
- If not logged in, action tools return an error with the login URL
- Set "Require Login for Purchases" off to skip this check (not recommended)

## Browser Compatibility

`document.modelContext` is available in:
- Claude browser (desktop app with browsing)
- ChatGPT with web search
- Perplexity
- Other agents implementing the W3C WebMCP proposal

Normal browsers (Chrome, Firefox, Safari) do not have this API. The script silently exits if `document.modelContext` is not found.
