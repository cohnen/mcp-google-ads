# API Reference

All tools are prefixed with the configured namespace (default: `shop`). Tool names follow the format `{namespace}/{tool_name}`.

Tool endpoints are accessed via the WooCommerce MCP adapter at `/wp-json/mcp/mcp-adapter-default-server` using JSON-RPC 2.0.

## Read Tools (Public)

### search_products

Search the product catalog.

**Input:**
```json
{
  "keyword": "tent",
  "category": "camping",
  "min_price": 100,
  "max_price": 500,
  "limit": 20
}
```

**Output:**
```json
{
  "count": 2,
  "products": [
    {
      "id": 123,
      "name": "Explorer Tent",
      "sku": "EXP-001",
      "price": 389.24,
      "currency": "USD",
      "stock_status": "in_stock",
      "categories": ["Camping", "Tents"]
    }
  ]
}
```

### get_product_details

Get full product details.

**Input:**
```json
{
  "product_id": 123
}
```

Alternatively by SKU:
```json
{
  "sku": "EXP-001"
}
```

### compare_products

Compare multiple products side by side.

**Input:**
```json
{
  "product_ids": [123, 456, 789]
}
```

### get_pricing

Get current pricing for products.

**Input:**
```json
{
  "product_ids": [123, 456]
}
```

### find_by_use_case

Find products by use case or activity.

**Input:**
```json
{
  "use_case": "glamping",
  "max_price": 2000,
  "category": "tents"
}
```

### get_tech_specs

Get technical specifications.

**Input:**
```json
{
  "product_id": 123
}
```

## Action Tools (Authenticated)

### add_to_cart

Add product to cart. Requires authentication.

**Input:**
```json
{
  "product_id": 123,
  "quantity": 2,
  "variation_id": 456
}
```

### request_quote

Submit a quote request.

**Input:**
```json
{
  "product_id": 123,
  "quantity": 10,
  "message": "Bulk order for resort"
}
```

### contact_sales

Submit a sales inquiry.

**Input:**
```json
{
  "reason": "installation",
  "message": "Need setup consultation"
}
```
