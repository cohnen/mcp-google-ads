<?php

defined('ABSPATH') || exit;

class WebMCP_WC_Abilities_Registry {

    private WebMCP_WC_Product_Data_Provider $provider;

    public function __construct() {
        $this->provider = new WebMCP_WC_Product_Data_Provider();
        add_action('abilities_api_init', [$this, 'register_abilities']);
    }

    private function namespace(): string {
        return apply_filters('webmcp_wc_tool_prefix', 'shop');
    }

    private function tool_id(string $name): string {
        return $this->namespace() . '/' . $name;
    }

    public function register_abilities(): void {
        $this->register_search_products();
        $this->register_get_product_details();
        $this->register_compare_products();
        $this->register_get_pricing();
        $this->register_find_by_use_case();
        $this->register_get_tech_specs();
        $this->register_add_to_cart();
        $this->register_request_quote();
        $this->register_contact_sales();
    }

    private function expose(string $ability_id): void {
        add_filter('woocommerce_mcp_include_ability', function ($included, $id) use ($ability_id) {
            if ($id === $ability_id) return true;
            return $included;
        }, 10, 2);
    }

    private function register_search_products(): void {
        $id = $this->tool_id('search_products');
        wp_register_ability($id, [
            'title' => __('Search Products', 'webmcp-for-woocommerce'),
            'description' => __('Search the WooCommerce product catalog by keyword, category, and price range. Returns matching products with pricing and stock status.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'keyword' => ['type' => 'string', 'description' => 'Search keyword'],
                    'category' => ['type' => 'string', 'description' => 'Category slug to filter by'],
                    'min_price' => ['type' => 'number', 'description' => 'Minimum price filter'],
                    'max_price' => ['type' => 'number', 'description' => 'Maximum price filter'],
                    'limit' => ['type' => 'integer', 'description' => 'Max results (default 20)', 'default' => 20],
                ],
            ],
            'callback' => function ($input) {
                $results = $this->provider->search_products((array) $input);
                return [
                    'count' => count($results),
                    'products' => $results,
                ];
            },
            'permission_callback' => '__return_true',
        ]);
        $this->expose($id);
    }

    private function register_get_product_details(): void {
        $id = $this->tool_id('get_product_details');
        wp_register_ability($id, [
            'title' => __('Get Product Details', 'webmcp-for-woocommerce'),
            'description' => __('Get full product details including description, pricing, stock status, categories, tags, and variations (for variable products).', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'product_id' => ['type' => 'integer', 'description' => 'WooCommerce product ID'],
                    'sku' => ['type' => 'string', 'description' => 'Product SKU (alternative to product_id)'],
                ],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $product = null;
                if (!empty($input['product_id'])) {
                    $product = $this->provider->get_product(intval($input['product_id']));
                } elseif (!empty($input['sku'])) {
                    $product = $this->provider->get_product_by_sku(sanitize_text_field($input['sku']));
                }
                if (!$product) {
                    return ['error' => 'Product not found.'];
                }
                return $product;
            },
            'permission_callback' => '__return_true',
        ]);
        $this->expose($id);
    }

    private function register_compare_products(): void {
        $id = $this->tool_id('compare_products');
        wp_register_ability($id, [
            'title' => __('Compare Products', 'webmcp-for-woocommerce'),
            'description' => __('Compare multiple products side by side. Returns full details for each product.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'product_ids' => [
                        'type' => 'array',
                        'items' => ['type' => 'integer'],
                        'description' => 'Array of product IDs to compare',
                        'minItems' => 2,
                        'maxItems' => 5,
                    ],
                ],
                'required' => ['product_ids'],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $ids = $input['product_ids'] ?? [];
                $comparison = $this->provider->compare_products(array_map('intval', $ids));
                return [
                    'count' => count($comparison),
                    'products' => $comparison,
                ];
            },
            'permission_callback' => '__return_true',
        ]);
        $this->expose($id);
    }

    private function register_get_pricing(): void {
        $id = $this->tool_id('get_pricing');
        wp_register_ability($id, [
            'title' => __('Get Product Pricing', 'webmcp-for-woocommerce'),
            'description' => __('Get current pricing for one or more products. Returns regular price, sale price, and currency.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'product_ids' => [
                        'type' => 'array',
                        'items' => ['type' => 'integer'],
                        'description' => 'Product IDs to get pricing for',
                    ],
                    'product_id' => ['type' => 'integer', 'description' => 'Single product ID'],
                ],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $ids = $input['product_ids'] ?? [];
                if (!empty($input['product_id'])) {
                    $ids[] = intval($input['product_id']);
                }
                if (empty($ids)) {
                    return ['error' => 'Provide product_ids or product_id.'];
                }

                $pricing = [];
                foreach (array_unique(array_map('intval', $ids)) as $id) {
                    $product = wc_get_product($id);
                    if ($product) {
                        $pricing[] = [
                            'id' => $product->get_id(),
                            'name' => $product->get_name(),
                            'sku' => $product->get_sku(),
                            'price' => $product->get_price() ? floatval($product->get_price()) : null,
                            'regular_price' => $product->get_regular_price() ? floatval($product->get_regular_price()) : null,
                            'sale_price' => $product->get_sale_price() ? floatval($product->get_sale_price()) : null,
                            'currency' => get_woocommerce_currency(),
                            'stock_status' => $product->get_stock_status(),
                        ];
                    }
                }

                return ['products' => $pricing];
            },
            'permission_callback' => '__return_true',
        ]);
        $this->expose($id);
    }

    private function register_find_by_use_case(): void {
        $id = $this->tool_id('find_by_use_case');
        wp_register_ability($id, [
            'title' => __('Find by Use Case', 'webmcp-for-woocommerce'),
            'description' => __('Find products that match a specific use case, activity, or requirement. Uses product tags, categories, and attributes to recommend the best products.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'use_case' => ['type' => 'string', 'description' => 'What the product is needed for (e.g. camping, glamping, family, event, wedding, retreat, hotel, workshop)'],
                    'max_price' => ['type' => 'number', 'description' => 'Maximum budget'],
                    'category' => ['type' => 'string', 'description' => 'Optional category to narrow search'],
                ],
                'required' => ['use_case'],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $use_case = sanitize_text_field($input['use_case'] ?? '');
                $args = ['limit' => 20, 'keyword' => $use_case];
                if (!empty($input['max_price'])) {
                    $args['max_price'] = floatval($input['max_price']);
                }
                if (!empty($input['category'])) {
                    $args['category'] = sanitize_text_field($input['category']);
                }

                $results = $this->provider->search_products($args);
                return [
                    'use_case' => $use_case,
                    'count' => count($results),
                    'products' => $results,
                ];
            },
            'permission_callback' => '__return_true',
        ]);
        $this->expose($id);
    }

    private function register_get_tech_specs(): void {
        $id = $this->tool_id('get_tech_specs');
        wp_register_ability($id, [
            'title' => __('Get Technical Specifications', 'webmcp-for-woocommerce'),
            'description' => __('Get technical specifications for a product including weight, dimensions, and custom attributes.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'product_id' => ['type' => 'integer', 'description' => 'Product ID'],
                    'sku' => ['type' => 'string', 'description' => 'Product SKU'],
                ],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $product_id = null;
                if (!empty($input['product_id'])) {
                    $product_id = intval($input['product_id']);
                } elseif (!empty($input['sku'])) {
                    $product_id = wc_get_product_id_by_sku(sanitize_text_field($input['sku']));
                }
                if (!$product_id) {
                    return ['error' => 'Product not found.'];
                }
                $specs = $this->provider->get_tech_specs($product_id);
                if (!$specs) {
                    return ['error' => 'Product not found.'];
                }
                return $specs;
            },
            'permission_callback' => '__return_true',
        ]);
        $this->expose($id);
    }

    private function register_add_to_cart(): void {
        $id = $this->tool_id('add_to_cart');
        wp_register_ability($id, [
            'title' => __('Add to Cart', 'webmcp-for-woocommerce'),
            'description' => __('Add a product to the shopping cart. Requires customer authentication.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'product_id' => ['type' => 'integer', 'description' => 'Product ID to add'],
                    'quantity' => ['type' => 'integer', 'description' => 'Quantity (default 1)', 'default' => 1],
                    'variation_id' => ['type' => 'integer', 'description' => 'Variation ID (for variable products)'],
                ],
                'required' => ['product_id'],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $product_id = intval($input['product_id'] ?? 0);
                $quantity = intval($input['quantity'] ?? 1);
                $variation_id = !empty($input['variation_id']) ? intval($input['variation_id']) : null;

                if (!$product_id) {
                    return ['error' => 'Product ID is required.'];
                }
                return $this->provider->add_to_cart($product_id, $quantity, $variation_id);
            },
            'permission_callback' => function () {
                return is_user_logged_in();
            },
        ]);
        $this->expose($id);
    }

    private function register_request_quote(): void {
        $id = $this->tool_id('request_quote');
        wp_register_ability($id, [
            'title' => __('Request Quote', 'webmcp-for-woocommerce'),
            'description' => __('Submit a quote request for a product. Creates a lead that the store owner can follow up on.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'product_id' => ['type' => 'integer', 'description' => 'Product ID'],
                    'quantity' => ['type' => 'integer', 'description' => 'Quantity needed', 'default' => 1],
                    'message' => ['type' => 'string', 'description' => 'Additional details or requirements'],
                ],
                'required' => ['product_id'],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $product_id = intval($input['product_id']);
                $product = wc_get_product($product_id);
                if (!$product) {
                    return ['error' => 'Product not found.'];
                }

                $quote_data = [
                    'product_name' => $product->get_name(),
                    'product_sku' => $product->get_sku(),
                    'quantity' => intval($input['quantity'] ?? 1),
                    'message' => sanitize_textarea_field($input['message'] ?? ''),
                    'requester_email' => wp_get_current_user()->user_email,
                    'requester_name' => wp_get_current_user()->display_name,
                ];

                do_action('webmcp_wc_quote_request', $quote_data);

                return [
                    'success' => true,
                    'message' => 'Quote request submitted.',
                    'data' => $quote_data,
                ];
            },
            'permission_callback' => function () {
                return is_user_logged_in();
            },
        ]);
        $this->expose($id);
    }

    private function register_contact_sales(): void {
        $id = $this->tool_id('contact_sales');
        wp_register_ability($id, [
            'title' => __('Contact Sales', 'webmcp-for-woocommerce'),
            'description' => __('Submit a sales inquiry. Creates a lead notification for the store owner.', 'webmcp-for-woocommerce'),
            'input_schema' => [
                'type' => 'object',
                'properties' => [
                    'reason' => ['type' => 'string', 'description' => 'Reason for inquiry (bulk order, custom config, installation, partnership, etc.)'],
                    'message' => ['type' => 'string', 'description' => 'Detailed message'],
                ],
                'required' => ['reason'],
            ],
            'callback' => function ($input) {
                $input = (array) $input;
                $inquiry = [
                    'reason' => sanitize_text_field($input['reason'] ?? ''),
                    'message' => sanitize_textarea_field($input['message'] ?? ''),
                    'requester_email' => wp_get_current_user()->user_email,
                    'requester_name' => wp_get_current_user()->display_name,
                ];

                do_action('webmcp_wc_sales_inquiry', $inquiry);

                return [
                    'success' => true,
                    'message' => 'Sales inquiry submitted.',
                    'data' => $inquiry,
                ];
            },
            'permission_callback' => function () {
                return is_user_logged_in();
            },
        ]);
        $this->expose($id);
    }
}
