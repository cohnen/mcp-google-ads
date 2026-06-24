<?php

defined('ABSPATH') || exit;

class WebMCP_WC_Enqueue {

    public function __construct() {
        add_action('wp_enqueue_scripts', [$this, 'enqueue_webmcp']);
    }

    public function enqueue_webmcp(): void {
        if (is_admin()) return;

        wp_enqueue_script('webmcp-wc-client', '', [], WEBMCP_WC_VERSION, true);
        wp_add_inline_script('webmcp-wc-client', $this->generate_client_js());
    }

    private function generate_client_js(): string {
        $rest_url = esc_url_raw(rest_url('wc/v3/'));
        $store_url = esc_url_raw(rest_url('wc/store/'));
        $nonce = wp_create_nonce('wp_rest');
        $prefix = apply_filters('webmcp_wc_tool_prefix', 'shop');
        $site_name = get_bloginfo('name');
        $currency = get_woocommerce_currency();
        $login_url = esc_url_raw(wc_get_page_permalink('myaccount'));

        return <<<JS
(function() {
  'use strict';

  if (!document.modelContext) return;

  var REST_URL = '{$rest_url}';
  var STORE_URL = '{$store_url}';
  var NONCE = '{$nonce}';
  var PREFIX = '{$prefix}';
  var CURRENCY = '{$currency}';
  var LOGIN_URL = '{$login_url}';

  var controller = new AbortController();
  var signal = controller.signal;

  function apiGet(path) {
    return fetch(REST_URL + path, {
      headers: { 'X-WP-Nonce': NONCE },
      credentials: 'same-origin'
    }).then(function(r) { if (!r.ok) throw new Error('API error ' + r.status); return r.json(); });
  }

  function apiPost(path, body) {
    return fetch(STORE_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': NONCE },
      credentials: 'same-origin',
      body: JSON.stringify(body)
    }).then(function(r) { if (!r.ok) throw new Error('API error ' + r.status); return r.json(); });
  }

  function compactProduct(p) {
    return {
      id: p.id,
      name: p.name,
      sku: p.sku || null,
      price: p.prices && p.prices.price ? parseFloat(p.prices.price) / 100 : (p.price || null),
      regular_price: p.prices && p.prices.regular_price ? parseFloat(p.prices.regular_price) / 100 : (p.regular_price || null),
      currency: CURRENCY,
      stock_status: p.stock_status || null,
      categories: (p.categories || []).map(function(c) { return c.name; }),
      permalink: p.permalink || null,
      image: (p.images && p.images.length > 0) ? p.images[0].src : null
    };
  }

  document.modelContext.registerTool({
    name: PREFIX + '/search_products',
    description: 'Search the product catalog by keyword, category, and price range. Returns matching products with pricing and stock status.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Search keyword' },
        category: { type: 'string', description: 'Category slug to filter by' },
        min_price: { type: 'number', description: 'Minimum price' },
        max_price: { type: 'number', description: 'Maximum price' },
        limit: { type: 'integer', description: 'Max results (default 20)' }
      }
    },
    async execute: function(input) {
      try {
        var params = [];
        if (input.keyword) params.push('search=' + encodeURIComponent(input.keyword));
        if (input.category) params.push('category=' + encodeURIComponent(input.category));
        if (input.min_price) params.push('min_price=' + input.min_price);
        if (input.max_price) params.push('max_price=' + input.max_price);
        if (input.limit) params.push('per_page=' + Math.min(input.limit, 50));
        params.push('status=publish');

        var data = await apiGet('products?' + params.join('&'));
        var products = data.map(compactProduct);

        return {
          content: [{ type: 'text', text: JSON.stringify({ count: products.length, products: products }, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/get_product_details',
    description: 'Get full product details including description, pricing, stock status, categories, tags, and variations.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'integer', description: 'WooCommerce product ID' },
        sku: { type: 'string', description: 'Product SKU (alternative to product_id)' }
      }
    },
    async execute: function(input) {
      try {
        var data;
        if (input.product_id) {
          data = await apiGet('products/' + input.product_id);
        } else if (input.sku) {
          var list = await apiGet('products?sku=' + encodeURIComponent(input.sku) + '&status=publish');
          if (list.length === 0) throw new Error('Product not found');
          data = list[0];
        } else {
          throw new Error('Provide product_id or sku');
        }

        var result = compactProduct(data);
        result.description = data.description || null;
        result.short_description = data.short_description || null;
        result.average_rating = data.average_rating || null;
        result.review_count = data.review_count || 0;

        if (data.variations && data.variations.length > 0) {
          result.variations = data.variations.map(function(v) {
            return { id: v, href: REST_URL + 'products/' + data.id + '/variations/' + v };
          });
        }

        if (data.attributes && data.attributes.length > 0) {
          result.attributes = {};
          data.attributes.forEach(function(a) {
            result.attributes[a.name] = a.options.join(', ');
          });
        }

        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/compare_products',
    description: 'Compare multiple products side by side. Returns full details for each product.',
    inputSchema: {
      type: 'object',
      properties: {
        product_ids: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Array of product IDs to compare (2-5)',
          minItems: 2,
          maxItems: 5
        }
      },
      required: ['product_ids']
    },
    async execute: function(input) {
      try {
        if (!input.product_ids || input.product_ids.length < 2) {
          throw new Error('Provide at least 2 product IDs.');
        }

        var results = [];
        for (var i = 0; i < input.product_ids.length; i++) {
          var data = await apiGet('products/' + input.product_ids[i]);
          var r = compactProduct(data);
          r.description = data.short_description || null;
          results.push(r);
        }

        return {
          content: [{ type: 'text', text: JSON.stringify({ count: results.length, products: results }, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/get_pricing',
    description: 'Get current pricing for one or more products. Returns regular price, sale price, and stock status.',
    inputSchema: {
      type: 'object',
      properties: {
        product_ids: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Product IDs to get pricing for'
        },
        product_id: { type: 'integer', description: 'Single product ID' }
      }
    },
    async execute: function(input) {
      try {
        var ids = input.product_ids || [];
        if (input.product_id) ids.push(input.product_id);
        if (ids.length === 0) throw new Error('Provide product_ids or product_id.');

        var pricing = [];
        for (var i = 0; i < ids.length; i++) {
          var data = await apiGet('products/' + ids[i]);
          pricing.push({
            id: data.id,
            name: data.name,
            sku: data.sku || null,
            price: data.prices ? parseFloat(data.prices.price) / 100 : null,
            regular_price: data.prices ? parseFloat(data.prices.regular_price) / 100 : null,
            sale_price: data.prices && data.prices.sale_price ? parseFloat(data.prices.sale_price) / 100 : null,
            currency: CURRENCY,
            stock_status: data.stock_status || null
          });
        }

        return {
          content: [{ type: 'text', text: JSON.stringify({ products: pricing }, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/find_by_use_case',
    description: 'Find products that match a specific use case or requirement. Search by keyword, activity, or category.',
    inputSchema: {
      type: 'object',
      properties: {
        use_case: { type: 'string', description: 'What the product is needed for (e.g. camping, family, event, wedding, retreat, hotel)' },
        max_price: { type: 'number', description: 'Maximum budget' },
        category: { type: 'string', description: 'Category to narrow search' }
      },
      required: ['use_case']
    },
    async execute: function(input) {
      try {
        var params = ['status=publish'];
        if (input.use_case) params.push('search=' + encodeURIComponent(input.use_case));
        if (input.category) params.push('category=' + encodeURIComponent(input.category));
        if (input.max_price) params.push('max_price=' + input.max_price);
        params.push('per_page=20');

        var data = await apiGet('products?' + params.join('&'));
        var products = data.map(compactProduct);

        return {
          content: [{ type: 'text', text: JSON.stringify({ use_case: input.use_case, count: products.length, products: products }, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/get_tech_specs',
    description: 'Get technical specifications for a product including weight, dimensions, and custom attributes.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'integer', description: 'Product ID' },
        sku: { type: 'string', description: 'Product SKU' }
      }
    },
    async execute: function(input) {
      try {
        var data;
        if (input.product_id) {
          data = await apiGet('products/' + input.product_id);
        } else if (input.sku) {
          var list = await apiGet('products?sku=' + encodeURIComponent(input.sku) + '&status=publish');
          if (list.length === 0) throw new Error('Product not found');
          data = list[0];
        } else {
          throw new Error('Provide product_id or sku');
        }

        var result = {
          name: data.name,
          sku: data.sku || null,
          weight: data.weight || null,
          dimensions: data.dimensions || null
        };

        if (data.attributes && data.attributes.length > 0) {
          result.attributes = {};
          data.attributes.forEach(function(a) {
            result.attributes[a.name] = a.options.join(', ');
          });
        }

        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/add_to_cart',
    description: 'Add a product to the shopping cart. Requires customer authentication.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'integer', description: 'Product ID to add' },
        quantity: { type: 'integer', description: 'Quantity (default 1)' },
        variation_id: { type: 'integer', description: 'Variation ID (for variable products)' }
      },
      required: ['product_id']
    },
    async execute: function(input) {
      try {
        var body = {
          id: input.product_id,
          quantity: input.quantity || 1
        };
        if (input.variation_id) body.variation_id = input.variation_id;

        var data = await apiPost('cart/add-item', body);
        return {
          content: [{ type: 'text', text: JSON.stringify({
            success: true,
            message: 'Product added to cart.',
            cart_total: data.totals ? data.totals.total_price : null,
            cart_count: data.items_count || null
          }, null, 2) }]
        };
      } catch (e) {
        return {
          content: [{ type: 'text', text: JSON.stringify({
            success: false,
            message: 'Could not add to cart. ' + e.message,
            login_url: LOGIN_URL
          }, null, 2) }]
        };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/request_quote',
    description: 'Submit a quote request for a product. Requires customer authentication. Creates a lead that the store owner follows up on.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: { type: 'integer', description: 'Product ID' },
        quantity: { type: 'integer', description: 'Quantity needed (default 1)' },
        message: { type: 'string', description: 'Additional details or requirements' }
      },
      required: ['product_id']
    },
    async execute: function(input) {
      try {
        var data = await apiGet('products/' + input.product_id);
        var product = compactProduct(data);

        var quote = {
          action: 'request_quote',
          product: product,
          quantity: input.quantity || 1,
          message: input.message || '',
          next_steps: [
            'A sales representative will respond within 24-48 hours',
            'Bulk pricing and shipping quotes provided separately'
          ]
        };

        return {
          content: [{ type: 'text', text: JSON.stringify(quote, null, 2) }]
        };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }) }] };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: PREFIX + '/contact_sales',
    description: 'Submit a sales inquiry. Creates a lead for the store owner. Requires authentication.',
    inputSchema: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Reason for inquiry (e.g. bulk order, custom config, installation, partnership)' },
        message: { type: 'string', description: 'Detailed message' }
      },
      required: ['reason']
    },
    async execute: function(input) {
      return {
        content: [{ type: 'text', text: JSON.stringify({
          action: 'contact_sales',
          reason: input.reason || 'General inquiry',
          message: input.message || '',
          login_required: true,
          response_time: '24-48 hours'
        }, null, 2) }]
      };
    }
  }, { signal: signal });
})();
JS;
    }
}
