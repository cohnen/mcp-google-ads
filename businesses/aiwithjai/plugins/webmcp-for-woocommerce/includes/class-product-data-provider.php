<?php

defined('ABSPATH') || exit;

class WebMCP_WC_Product_Data_Provider {

    private int $cache_ttl = 300;

    public function search_products(array $args = []): array {
        $query_args = [
            'limit' => $args['limit'] ?? 50,
            'status' => 'publish',
            'type' => ['simple', 'variable'],
        ];

        if (!empty($args['keyword'])) {
            $query_args['s'] = sanitize_text_field($args['keyword']);
        }
        if (!empty($args['category'])) {
            $query_args['category'] = [sanitize_text_field($args['category'])];
        }
        if (!empty($args['min_price'])) {
            $query_args['min_price'] = floatval($args['min_price']);
        }
        if (!empty($args['max_price'])) {
            $query_args['max_price'] = floatval($args['max_price']);
        }

        $products = wc_get_products($query_args);
        $results = [];

        foreach ($products as $product) {
            $results[] = $this->compact_product($product);
        }

        return $results;
    }

    public function get_product(int $product_id): ?array {
        $product = wc_get_product($product_id);
        if (!$product || $product->get_status() !== 'publish') {
            return null;
        }
        return $this->full_product($product);
    }

    public function get_product_by_sku(string $sku): ?array {
        $product_id = wc_get_product_id_by_sku(sanitize_text_field($sku));
        if (!$product_id) {
            return null;
        }
        return $this->get_product($product_id);
    }

    public function compare_products(array $product_ids): array {
        $comparison = [];
        foreach ($product_ids as $id) {
            $product = $this->get_product(intval($id));
            if ($product) {
                $comparison[] = $product;
            }
        }
        return $comparison;
    }

    public function find_by_attribute(string $attribute, string $value): array {
        $products = wc_get_products([
            'limit' => 50,
            'status' => 'publish',
            'attribute' => sanitize_text_field($attribute),
            'attribute_term' => sanitize_text_field($value),
        ]);

        return array_map([$this, 'compact_product'], $products);
    }

    public function get_tech_specs(int $product_id): ?array {
        $product = wc_get_product($product_id);
        if (!$product || $product->get_status() !== 'publish') {
            return null;
        }

        $attributes = $product->get_attributes();
        $specs = [];

        foreach ($attributes as $name => $attribute) {
            if ($attribute->is_taxonomy()) {
                $terms = wp_get_post_terms($product_id, $attribute->get_name(), ['fields' => 'names']);
                $specs[$name] = !is_wp_error($terms) ? implode(', ', $terms) : '';
            } else {
                $specs[$name] = $attribute->get_value();
            }
        }

        return [
            'name' => $product->get_name(),
            'sku' => $product->get_sku(),
            'weight' => $product->get_weight() ? $product->get_weight() . ' ' . get_option('woocommerce_weight_unit') : null,
            'dimensions' => $product->has_dimensions() ? [
                'length' => $product->get_length(),
                'width' => $product->get_width(),
                'height' => $product->get_height(),
                'unit' => get_option('woocommerce_dimension_unit'),
            ] : null,
            'attributes' => $specs,
        ];
    }

    private function compact_product(\WC_Product $product): array {
        return [
            'id' => $product->get_id(),
            'name' => $product->get_name(),
            'slug' => $product->get_slug(),
            'sku' => $product->get_sku(),
            'type' => $product->get_type(),
            'price' => $product->get_price() ? floatval($product->get_price()) : null,
            'sale_price' => $product->get_sale_price() ? floatval($product->get_sale_price()) : null,
            'regular_price' => $product->get_regular_price() ? floatval($product->get_regular_price()) : null,
            'currency' => get_woocommerce_currency(),
            'categories' => wp_get_post_terms($product->get_id(), 'product_cat', ['fields' => 'names']),
            'tags' => wp_get_post_terms($product->get_id(), 'product_tag', ['fields' => 'names']),
            'stock_status' => $product->get_stock_status(),
            'permalink' => $product->get_permalink(),
            'image' => wp_get_attachment_url($product->get_image_id()) ?: null,
        ];
    }

    private function full_product(\WC_Product $product): array {
        $data = $this->compact_product($product);

        $data['description'] = $product->get_description();
        $data['short_description'] = $product->get_short_description();
        $data['average_rating'] = floatval($product->get_average_rating());
        $data['review_count'] = $product->get_review_count();

        if ($product->is_type('variable')) {
            $variations = $product->get_available_variations();
            $data['variations'] = array_map(function ($v) {
                return [
                    'id' => $v['variation_id'],
                    'sku' => $v['sku'],
                    'price' => floatval($v['display_price']),
                    'attributes' => $v['attributes'],
                    'stock_status' => $v['is_in_stock'] ? 'in_stock' : 'out_of_stock',
                    'image' => $v['image']['url'] ?? null,
                ];
            }, $variations);
        }

        $data['meta'] = array_filter([
            'brand' => $product->get_meta('brand'),
            'material' => $product->get_meta('material'),
            'warranty' => $product->get_meta('warranty'),
        ]);

        return $data;
    }

    public function add_to_cart(int $product_id, int $quantity = 1, ?int $variation_id = null): array {
        if (!WC()->cart) {
            wc_load_cart();
        }

        $product = wc_get_product($variation_id ?: $product_id);
        if (!$product) {
            return ['success' => false, 'message' => 'Product not found.'];
        }

        if (!$product->is_in_stock()) {
            return ['success' => false, 'message' => 'Product is out of stock.'];
        }

        $added = WC()->cart->add_to_cart($product_id, $quantity, $variation_id);
        if (!$added) {
            return ['success' => false, 'message' => 'Could not add product to cart.'];
        }

        return [
            'success' => true,
            'message' => 'Product added to cart.',
            'cart_total' => WC()->cart->get_total('edit'),
            'cart_count' => WC()->cart->get_cart_contents_count(),
        ];
    }
}
