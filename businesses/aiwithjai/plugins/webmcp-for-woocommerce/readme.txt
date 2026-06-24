=== WebMCP for WooCommerce ===
Contributors: aiwithjai
Tags: woocommerce, webmcp, mcp, ai, llm, shopping, tools
Requires at least: 6.5
Tested up to: 6.8
Requires PHP: 8.2
Stable tag: 0.1.0
License: GPLv2 or later

Registers WooCommerce shopping tools via the Abilities API + WebMCP so AI agents can browse, search, compare, and purchase products.

== Description ==

WebMCP for WooCommerce bridges your WooCommerce store with AI agents. It registers product browsing and cart tools through two channels:

* **Server-side MCP** — via the WordPress Abilities API (`wp_register_ability()`) and WooCommerce's built-in MCP adapter (WooCommerce 10.3+). AI agents using the MCP protocol can search products, get details, compare models, check pricing, find by use case, and read tech specs.
* **Client-side WebMCP** — via `document.modelContext.registerTool()`, injected in the browser for AI agents that browse your site (Claude browser, ChatGPT with web search, Perplexity).

**9 tools included:**
* `search_products` — Search catalog by keyword, category, price
* `get_product_details` — Full product info, description, variations
* `compare_products` — Side-by-side comparison of 2-5 products
* `get_pricing` — Current pricing, sales, stock status
* `find_by_use_case` — Find products by use case / activity
* `get_tech_specs` — Technical specifications and attributes
* `add_to_cart` — Add product to cart (logged-in customers)
* `request_quote` — Submit quote request
* `contact_sales` — Submit sales inquiry

All product data is pulled dynamically from WooCommerce — no hardcoded pricing.

== Installation ==

1. Upload the `webmcp-for-woocommerce` folder to `/wp-content/plugins/`
2. Activate the plugin via Plugins > Installed Plugins
3. Go to WooCommerce > Settings > WebMCP to configure
4. Verify the MCP endpoint: `https://yoursite.com/wp-json/mcp/mcp-adapter-default-server`

== Frequently Asked Questions ==

= Which AI agents can use these tools? =

Server-side MCP tools work with any MCP client (Claude API, custom agents). Client-side WebMCP works with AI browsers that implement `document.modelContext` (Claude browser, ChatGPT with web search).

= Do I need WooCommerce 10.3+? =

Yes. The MCP adapter was introduced in WooCommerce 10.3. The plugin will not register server-side tools on older versions.

= Are action tools (add_to_cart) secure? =

Yes. Action tools require customer authentication. Read tools are public.

= Does this work with any WooCommerce store? =

Yes. Product data is read dynamically from the WooCommerce catalog including custom attributes, categories, and tags.

== Changelog ==

= 0.1.0 =
* Initial release
* 9 WooCommerce shopping tools via Abilities API
* Client-side WebMCP JavaScript injection
* Admin settings page under WooCommerce > Settings > WebMCP

== Upgrade Notice ==

= 0.1.0 =
Initial release.
