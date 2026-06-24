<?php
/**
 * Plugin Name: NomadixGear WebMCP Integration
 * Description: Exposes NomadixGear product tools via WebMCP (W3C navigator.modelContext proposal) so AI agents can search, compare, and interact with the product catalog directly in the browser.
 * Version: 1.0.0
 * Author: NomadixGear
 * Requires at least: 6.0
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('wp_enqueue_scripts', 'nomadixgear_webmcp_enqueue');

function nomadixgear_webmcp_enqueue(): void {
    if (!is_admin()) {
        wp_enqueue_script('nomadixgear-webmcp', '', [], '1.0.0', true);
        wp_add_inline_script('nomadixgear-webmcp', nomadixgear_webmcp_js());
    }
}

function nomadixgear_webmcp_js(): string {
    $rest_url  = esc_url_raw(rest_url('wc/v3/'));
    $cart_url  = esc_url_raw(rest_url('wc/store/cart/'));
    $nonce     = wp_create_nonce('wp_rest');
    $site_name = get_bloginfo('name');

    return <<<JS
(function() {
  'use strict';

  if (!document.modelContext) return;

  const REST_URL = '{$rest_url}';
  const CART_URL = '{$cart_url}';
  const NONCE    = '{$nonce}';

  const PRODUCTS = {
    explorer: {
      name: 'Gome Explorer',
      slug: 'explorer',
      diameter: '2.4m',
      area: '6.7m\u00B2',
      height: '3.0m',
      wallHeight: null,
      capacity: 'Up to 4 people',
      sides: 8,
      upperVents: 1,
      weight: '<12.5kg',
      tiers: {
        sp: { sku: 'GexKiSe', price: 389.24, material: 'PU-coated polyester', warranty: '6 months', available: true },
        permanent: { sku: null, price: null, material: null, warranty: null, available: false }
      }
    },
    clan: {
      name: 'Gome Clan',
      slug: 'clan',
      diameter: '3.4m',
      area: '10.7m\u00B2',
      height: '3.6m',
      wallHeight: '1.6m',
      capacity: 'Up to 4 people',
      sides: 10,
      upperVents: 2,
      weight: null,
      tiers: {
        sp: { sku: 'GclKiSe', price: 1509.69, material: 'PU-coated polyester', warranty: '6 months', available: true },
        permanent: { sku: 'GclKiPe', price: 1951.78, material: '100% dyed acrylic (Sauleda Marine)', warranty: '5 years', available: true }
      }
    },
    legion: {
      name: 'Gome Legion',
      slug: 'legion',
      diameter: '4.7m',
      area: '16m\u00B2',
      height: '3.6m',
      wallHeight: '1.8m',
      capacity: 'Up to 12 people',
      sides: 12,
      upperVents: 2,
      weight: null,
      tiers: {
        sp: { sku: 'GleKiSe', price: 2321.78, material: 'PU-coated polyester', warranty: '6 months', available: true },
        permanent: { sku: 'GleKiPe', price: null, material: '100% dyed acrylic (Sauleda Marine)', warranty: '5 years', available: false }
      }
    },
    tribal: {
      name: 'Gome Tribal',
      slug: 'tribal',
      diameter: '6m',
      area: '29m\u00B2',
      height: '4.0m',
      wallHeight: '2.0m',
      capacity: 'Up to 24 people',
      sides: 16,
      upperVents: 2,
      weight: null,
      tiers: {
        sp: { sku: 'GtrKiSe', price: 2728.37, material: 'PU-coated polyester', warranty: '6 months', available: true },
        permanent: { sku: 'GtrKiPe', price: null, material: '100% dyed acrylic (Sauleda Marine)', warranty: '5 years', available: false }
      },
      exclusive: 'Removable floor center with chimney opening \u2014 open fire inside for group gatherings, music circles, workshops, large kitchens'
    },
    ceremony: {
      name: 'Gome Ceremony',
      slug: 'ceremony',
      diameter: null,
      area: null,
      height: null,
      wallHeight: null,
      capacity: null,
      sides: null,
      upperVents: null,
      weight: null,
      tiers: {
        sp: { sku: 'GceKiSe', price: 4344.00, material: 'PU-coated polyester', warranty: '6 months', available: true },
        permanent: { sku: 'GceKiPe', price: 7766.40, material: '100% dyed acrylic (Sauleda Marine)', warranty: '5 years', available: true }
      }
    },
    community: {
      name: 'Gome Community',
      slug: 'community',
      diameter: null,
      area: null,
      height: null,
      wallHeight: null,
      capacity: null,
      sides: null,
      upperVents: null,
      weight: null,
      tiers: {
        sp: { sku: 'GcoKiSe', price: 5460.00, material: 'PU-coated polyester', warranty: '6 months', available: true },
        permanent: { sku: 'GcoKiPe', price: 9457.00, material: '100% dyed acrylic (Sauleda Marine)', warranty: '5 years', available: true }
      }
    }
  };

  const productKeys = Object.keys(PRODUCTS);

  function findProduct(query) {
    var q = query.toLowerCase().trim();
    for (var i = 0; i < productKeys.length; i++) {
      var key = productKeys[i];
      var p = PRODUCTS[key];
      if (key === q || p.name.toLowerCase().includes(q) || p.slug === q) return p;
    }
    for (var i = 0; i < productKeys.length; i++) {
      var key = productKeys[i];
      var p = PRODUCTS[key];
      if (p.tiers.sp && p.tiers.sp.sku && p.tiers.sp.sku.toLowerCase() === q) return p;
      if (p.tiers.permanent && p.tiers.permanent.sku && p.tiers.permanent.sku.toLowerCase() === q) return p;
    }
    return null;
  }

  function formatProduct(p, tier) {
    var t = p.tiers[tier] || {};
    return {
      name: p.name,
      sku: t.sku || null,
      price: t.price ? '$' + t.price.toFixed(2) : 'TBD',
      tier: tier === 'sp' ? 'Semi-Permanent' : 'Permanent',
      material: t.material || null,
      warranty: t.warranty || null,
      dimensions: {
        diameter: p.diameter,
        area: p.area,
        height: p.height,
        wallHeight: p.wallHeight
      },
      capacity: p.capacity,
      sides: p.sides,
      upperVents: p.upperVents,
      weight: p.weight,
      exclusive: p.exclusive || null
    };
  }

  function formatProductCompact(p) {
    return {
      name: p.name,
      slug: p.slug,
      diameter: p.diameter,
      area: p.area,
      capacity: p.capacity,
      semiPermanentPrice: p.tiers.sp && p.tiers.sp.price ? '$' + p.tiers.sp.price.toFixed(2) : null,
      permanentPrice: p.tiers.permanent && p.tiers.permanent.price ? '$' + p.tiers.permanent.price.toFixed(2) : null
    };
  }

  var controller = new AbortController();
  var signal = controller.signal;

  document.modelContext.registerTool({
    name: 'search_products',
    description: 'Search the NomadixGear product catalog. Returns matching Gome tent models with pricing and specs. Can filter by keyword, capacity (number of people), and price range.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search keyword (model name, use case, feature)' },
        minCapacity: { type: 'number', description: 'Minimum number of people the tent should accommodate' },
        maxPrice: { type: 'number', description: 'Maximum price in USD' },
        minPrice: { type: 'number', description: 'Minimum price in USD' },
        tier: { type: 'string', enum: ['sp', 'permanent', 'any'], description: 'Material tier: sp=Semi-Permanent, permanent=Permanent, any=both' }
      }
    },
    async execute(input) {
      var results = [];
      var query = (input.query || '').toLowerCase().trim();
      var minCap = input.minCapacity || 0;
      var maxPrice = input.maxPrice || Infinity;
      var minPrice = input.minPrice || 0;
      var tier = input.tier || 'any';

      for (var i = 0; i < productKeys.length; i++) {
        var key = productKeys[i];
        var p = PRODUCTS[key];

        if (query && !p.name.toLowerCase().includes(query) && key !== query && !(p.tiers.sp && p.tiers.sp.sku && p.tiers.sp.sku.toLowerCase().includes(query)) && !(p.tiers.permanent && p.tiers.permanent.sku && p.tiers.permanent.sku.toLowerCase().includes(query))) continue;

        var capMatch = true;
        if (minCap > 0 && p.capacity) {
          var capNum = parseInt(p.capacity.replace(/[^0-9]/g, ''), 10);
          if (isNaN(capNum) || capNum < minCap) capMatch = false;
        }

        var priceMatch = false;
        var spPrice = p.tiers.sp ? p.tiers.sp.price : null;
        var permPrice = p.tiers.permanent ? p.tiers.permanent.price : null;

        if (tier === 'any' || tier === 'sp') {
          if (spPrice && spPrice >= minPrice && spPrice <= maxPrice) priceMatch = true;
        }
        if (tier === 'any' || tier === 'permanent') {
          if (permPrice && permPrice >= minPrice && permPrice <= maxPrice) priceMatch = true;
        }
        if (tier === 'any' && !spPrice && !permPrice) priceMatch = true;
        if (minPrice === 0 && maxPrice === Infinity) priceMatch = true;

        if (capMatch && priceMatch) results.push(formatProductCompact(p));
      }

      if (results.length === 0) {
        results = productKeys.map(function(k) { return formatProductCompact(PRODUCTS[k]); });
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ count: results.length, products: results }, null, 2) }]
      };
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: 'get_product_details',
    description: 'Get full specifications, pricing, and materials for a specific NomadixGear Gome model. Returns dimensions, capacity, material options, warranty, and unique features.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Model name or slug (explorer, clan, legion, tribal, ceremony, community)' },
        tier: { type: 'string', enum: ['sp', 'permanent', 'both'], description: 'Material tier to show pricing for. Default: both' }
      },
      required: ['model']
    },
    async execute(input) {
      var p = findProduct(input.model || '');
      if (!p) {
        return {
          content: [{ type: 'text', text: 'Product not found. Available models: explorer, clan, legion, tribal, ceremony, community' }]
        };
      }

      var tier = input.tier || 'both';
      var result = { name: p.name, slug: p.slug };

      result.dimensions = {
        diameter: p.diameter || 'Contact for details',
        area: p.area || 'Contact for details',
        height: p.height || 'Contact for details',
        wallHeight: p.wallHeight || 'N/A'
      };

      result.capacity = p.capacity || 'Contact for details';
      result.sides = p.sides;
      result.upperVents = p.upperVents;
      result.weight = p.weight || 'Contact for details';

      result.construction = '3-part velcro-attached design (roof, wall, floor) \u2014 each part replaceable independently';
      result.ventilation = '360-degree upper vents + cross-ventilation + dynamic blinds';
      result.includes = ['Roof, wall, and floor panels', 'Carrying bag', 'Stainless steel stakes', 'All necessary ropes'];
      result.notIncluded = ['Pole (sold separately)', 'Platform/flooring', 'Shipping', 'Installation'];

      if (p.exclusive) result.exclusiveFeature = p.exclusive;

      result.pricing = {};
      if ((tier === 'both' || tier === 'sp') && p.tiers.sp) {
        result.pricing.semiPermanent = {
          sku: p.tiers.sp.sku,
          price: p.tiers.sp.price ? '$' + p.tiers.sp.price.toFixed(2) : 'TBD',
          material: p.tiers.sp.material,
          warranty: p.tiers.sp.warranty,
          lifeExpectancy: '~30 months continuous sun'
        };
      }
      if ((tier === 'both' || tier === 'permanent') && p.tiers.permanent) {
        result.pricing.permanent = {
          sku: p.tiers.permanent.sku,
          price: p.tiers.permanent.price ? '$' + p.tiers.permanent.price.toFixed(2) : 'TBD',
          material: p.tiers.permanent.material,
          warranty: p.tiers.permanent.warranty,
          thread: 'Tenara (NASA-grade expanded PTFE by Gore)',
          properties: ['Fire retardant', 'Mold proof']
        };
      }

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: 'compare_models',
    description: 'Compare 2-3 NomadixGear Gome models side by side. Shows dimensions, capacity, pricing for both material tiers, and unique features.',
    inputSchema: {
      type: 'object',
      properties: {
        models: {
          type: 'array',
          items: { type: 'string' },
          description: 'Model names or slugs to compare (2-3 models)',
          minItems: 2,
          maxItems: 3
        }
      },
      required: ['models']
    },
    async execute(input) {
      var models = input.models || [];
      if (models.length < 2) {
        return { content: [{ type: 'text', text: 'Please provide at least 2 models to compare.' }] };
      }

      var comparison = [];
      for (var i = 0; i < models.length; i++) {
        var p = findProduct(models[i]);
        if (!p) {
          comparison.push({ model: models[i], error: 'Not found' });
          continue;
        }
        comparison.push({
          name: p.name,
          diameter: p.diameter,
          area: p.area,
          height: p.height,
          capacity: p.capacity,
          spPrice: p.tiers.sp && p.tiers.sp.price ? '$' + p.tiers.sp.price.toFixed(2) : 'N/A',
          spWarranty: p.tiers.sp ? p.tiers.sp.warranty : 'N/A',
          permPrice: p.tiers.permanent && p.tiers.permanent.price ? '$' + p.tiers.permanent.price.toFixed(2) : 'TBD',
          permWarranty: p.tiers.permanent ? p.tiers.permanent.warranty : 'N/A',
          exclusive: p.exclusive || null
        });
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ comparison: comparison }, null, 2) }]
      };
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: 'get_pricing',
    description: 'Get pricing for a NomadixGear Gome model by material tier. Semi-Permanent uses PU-coated polyester (6-month warranty). Permanent uses acrylic Sauleda fabric with Tenara thread (5-year warranty).',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Model name or slug' },
        tier: { type: 'string', enum: ['sp', 'permanent'], description: 'Material tier' }
      },
      required: ['model']
    },
    async execute(input) {
      var p = findProduct(input.model || '');
      if (!p) {
        return { content: [{ type: 'text', text: 'Product not found. Available: explorer, clan, legion, tribal, ceremony, community' }] };
      }

      var tier = input.tier || 'sp';
      var t = p.tiers[tier];

      if (!t || !t.available) {
        return {
          content: [{ type: 'text', text: JSON.stringify({ model: p.name, tier: tier === 'sp' ? 'Semi-Permanent' : 'Permanent', status: 'Not available in this tier', alternativeTier: tier === 'sp' ? 'Permanent' : 'Semi-Permanent', alternativePrice: tier === 'sp' && p.tiers.permanent ? (p.tiers.permanent.price ? '$' + p.tiers.permanent.price.toFixed(2) : 'TBD') : (p.tiers.sp && p.tiers.sp.price ? '$' + p.tiers.sp.price.toFixed(2) : 'N/A') }, null, 2) }]
        };
      }

      var result = {
        model: p.name,
        tier: tier === 'sp' ? 'Semi-Permanent' : 'Permanent',
        sku: t.sku,
        price: '$' + t.price.toFixed(2),
        currency: 'USD',
        material: t.material,
        warranty: t.warranty
      };

      if (tier === 'permanent') {
        result.thread = 'Tenara (NASA-grade expanded PTFE)';
        result.properties = ['Fire retardant', 'Mold proof'];
      } else {
        result.lifeExpectancy = '~30 months continuous sun';
      }

      result.includes = ['Roof, wall, and floor panels', 'Connectors and hardware', 'Carry bag'];
      result.notIncluded = ['Pole (sold separately)', 'Platform/flooring', 'Shipping', 'Installation'];

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: 'find_by_use_case',
    description: 'Get product recommendations based on use case or user profile. NomadixGear makes luxury camping tents (Gome line) with models ranging from solo camping to large community events.',
    inputSchema: {
      type: 'object',
      properties: {
        useCase: {
          type: 'string',
          description: 'Use case or user profile. Examples: solo camping, couple, family, van life, glamping, group gathering, retreat, event, ceremony, community housing, hotel, resort',
          examples: ['van life', 'glamping', 'family camping', 'retreat', 'event', 'community housing']
        },
        budget: { type: 'number', description: 'Maximum budget in USD' },
        people: { type: 'number', description: 'Number of people to accommodate' }
      },
      required: ['useCase']
    },
    async execute(input) {
      var useCase = (input.useCase || '').toLowerCase();
      var budget = input.budget || Infinity;
      var people = input.people || 0;

      var useCaseMap = {
        'solo': ['explorer'],
        'couple': ['explorer', 'clan'],
        'van life': ['clan', 'legion'],
        'vanlife': ['clan', 'legion'],
        'family': ['clan', 'legion'],
        'glamping': ['legion', 'tribal'],
        'group': ['tribal', 'ceremony'],
        'gathering': ['tribal', 'ceremony', 'community'],
        'retreat': ['legion', 'tribal', 'ceremony'],
        'event': ['ceremony', 'community'],
        'ceremony': ['ceremony'],
        'wedding': ['ceremony', 'community'],
        'community': ['community'],
        'housing': ['tribal', 'ceremony', 'community'],
        'hotel': ['clan', 'legion', 'tribal'],
        'resort': ['legion', 'tribal', 'ceremony'],
        'workshop': ['tribal', 'ceremony'],
        'music': ['tribal', 'ceremony'],
        'camping': ['explorer', 'clan']
      };

      var recommendedKeys = [];
      for (var uc in useCaseMap) {
        if (useCase.includes(uc)) {
          recommendedKeys = useCaseMap[uc];
          break;
        }
      }
      if (recommendedKeys.length === 0) recommendedKeys = ['clan', 'legion', 'tribal'];

      var recommendations = [];
      for (var i = 0; i < recommendedKeys.length; i++) {
        var p = PRODUCTS[recommendedKeys[i]];
        if (!p) continue;

        var bestTier = null;
        var bestPrice = null;
        if (p.tiers.sp && p.tiers.sp.price && p.tiers.sp.price <= budget) {
          bestTier = 'Semi-Permanent';
          bestPrice = p.tiers.sp.price;
        }
        if (p.tiers.permanent && p.tiers.permanent.price && p.tiers.permanent.price <= budget) {
          if (!bestPrice || p.tiers.permanent.price < bestPrice) {
            bestTier = 'Permanent';
            bestPrice = p.tiers.permanent.price;
          }
        }

        recommendations.push({
          model: p.name,
          slug: p.slug,
          diameter: p.diameter,
          area: p.area,
          capacity: p.capacity,
          bestTier: bestTier,
          bestPrice: bestPrice ? '$' + bestPrice.toFixed(2) : null,
          reason: getRecommendationReason(p, useCase)
        });
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ useCase: input.useCase, budget: budget === Infinity ? null : '$' + budget, people: people || null, recommendations: recommendations }, null, 2) }]
      };
    }
  }, { signal: signal });

  function getRecommendationReason(p, useCase) {
    if (useCase.includes('solo') || useCase.includes('camping')) return 'Lightweight and compact, perfect for ' + useCase;
    if (useCase.includes('family') || useCase.includes('couple')) return 'Great balance of space and portability';
    if (useCase.includes('van')) return 'Easy to set up and pack, fits the nomadic lifestyle';
    if (useCase.includes('glamp')) return 'Spacious with premium materials for a luxury outdoor experience';
    if (useCase.includes('group') || useCase.includes('gather')) return 'Ample space for groups with 360-degree ventilation';
    if (useCase.includes('retreat') || useCase.includes('resort') || useCase.includes('hotel')) return 'Durable Permanent tier ideal for commercial/repeated use';
    if (useCase.includes('event') || useCase.includes('ceremony') || useCase.includes('wedding')) return 'Impressive scale for memorable events';
    if (useCase.includes('community') || useCase.includes('housing')) return 'Maximum space for communal living or housing solutions';
    if (p.exclusive) return 'Features open-fire capability for ' + useCase;
    return 'Versatile Gome design suitable for ' + useCase;
  }

  document.modelContext.registerTool({
    name: 'get_tech_specs',
    description: 'Get technical specifications for a NomadixGear Gome model or the entire Gome line. Includes dimensions, materials, construction details, and warranty information.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Specific model name/slug, or "all" for the full line' },
        section: {
          type: 'string',
          enum: ['dimensions', 'materials', 'construction', 'warranty', 'all'],
          description: 'Which section to return. Default: all'
        }
      }
    },
    async execute(input) {
      var model = (input.model || 'all').toLowerCase().trim();
      var section = input.section || 'all';

      if (model === 'all') {
        var allSpecs = {};
        for (var i = 0; i < productKeys.length; i++) {
          var key = productKeys[i];
          allSpecs[key] = buildSpecSection(PRODUCTS[key], section);
        }
        return {
          content: [{ type: 'text', text: JSON.stringify({ section: section, gomeLine: allSpecs }, null, 2) }]
        };
      }

      var p = findProduct(model);
      if (!p) {
        return { content: [{ type: 'text', text: 'Model not found. Available: explorer, clan, legion, tribal, ceremony, community, or "all"' }] };
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ model: p.name, section: section, specs: buildSpecSection(p, section) }, null, 2) }]
      };
    }
  }, { signal: signal });

  function buildSpecSection(p, section) {
    var result = {};

    if (section === 'all' || section === 'dimensions') {
      result.dimensions = {
        diameter: p.diameter,
        area: p.area,
        height: p.height,
        wallHeight: p.wallHeight,
        sides: p.sides,
        upperVents: p.upperVents,
        weight: p.weight
      };
    }

    if (section === 'all' || section === 'materials') {
      result.materials = {};
      if (p.tiers.sp) {
        result.materials.semiPermanent = {
          fabric: 'Thick polyester with PU waterproof coating',
          treatment: 'UV and anti-mold treated',
          lifeExpectancy: '~30 months continuous sun',
          thread: 'Standard polyester'
        };
      }
      if (p.tiers.permanent) {
        result.materials.permanent = {
          fabric: '100% dyed acrylic (Sauleda Marine or equivalent)',
          thread: 'Tenara (NASA-grade expanded PTFE by Gore)',
          properties: ['Fire retardant', 'Mold proof']
        };
      }
    }

    if (section === 'all' || section === 'construction') {
      result.construction = {
        design: '3-part velcro-attached (roof, wall, floor)',
        keyFeature: 'Each part replaceable independently',
        ventilation: '360-degree upper vents + cross-ventilation + dynamic blinds',
        setup: 'Stainless steel stakes + ropes',
        poleNote: 'Pole sold separately, can also hang from tree',
        included: ['Roof, wall, and floor', 'Carrying bag', 'Stainless steel stakes', 'Ropes']
      };
      if (p.exclusive) result.construction.exclusive = p.exclusive;
    }

    if (section === 'all' || section === 'warranty') {
      result.warranty = {};
      if (p.tiers.sp) result.warranty.semiPermanent = p.tiers.sp.warranty;
      if (p.tiers.permanent) result.warranty.permanent = p.tiers.permanent.warranty;
    }

    return result;
  }

  document.modelContext.registerTool({
    name: 'add_to_cart',
    description: 'Add a NomadixGear Gome model to the WooCommerce shopping cart. Use this when the user has decided on a specific model and material tier.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Model name or slug' },
        tier: { type: 'string', enum: ['sp', 'permanent'], description: 'Material tier' },
        quantity: { type: 'number', description: 'Quantity to add (default: 1)' }
      },
      required: ['model', 'tier']
    },
    async execute(input) {
      var p = findProduct(input.model || '');
      if (!p) {
        return { content: [{ type: 'text', text: 'Product not found. Available: explorer, clan, legion, tribal, ceremony, community' }] };
      }

      var tier = input.tier || 'sp';
      var t = p.tiers[tier];
      if (!t || !t.available) {
        return { content: [{ type: 'text', text: p.name + ' is not available in ' + (tier === 'sp' ? 'Semi-Permanent' : 'Permanent') + ' tier.' }] };
      }

      var quantity = input.quantity || 1;

      try {
        var resp = await fetch(CART_URL + 'add-item', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-WP-Nonce': NONCE
          },
          credentials: 'same-origin',
          body: JSON.stringify({ id: t.sku, quantity: quantity })
        });

        if (!resp.ok) {
          var fallbackUrl = '/shop/?add-to-cart=' + encodeURIComponent(t.sku) + '&quantity=' + quantity;
          return {
            content: [{ type: 'text', text: JSON.stringify({ action: 'add_to_cart', model: p.name, sku: t.sku, tier: tier === 'sp' ? 'Semi-Permanent' : 'Permanent', price: '$' + t.price.toFixed(2), quantity: quantity, status: 'redirect', cartUrl: fallbackUrl, message: 'Click to add to cart: ' + fallbackUrl }, null, 2) }]
          };
        }

        var data = await resp.json();
        return {
          content: [{ type: 'text', text: JSON.stringify({ action: 'add_to_cart', model: p.name, sku: t.sku, tier: tier === 'sp' ? 'Semi-Permanent' : 'Permanent', price: '$' + t.price.toFixed(2), quantity: quantity, status: 'added', cartTotal: data.totals ? data.totals.total_price : null }, null, 2) }]
        };
      } catch (e) {
        return {
          content: [{ type: 'text', text: JSON.stringify({ action: 'add_to_cart', model: p.name, sku: t.sku, status: 'error', message: 'Could not add to cart via API. Visit /shop/ to add manually.' }, null, 2) }]
        };
      }
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: 'request_quote',
    description: 'Request a custom quote for Ceremony or Community Gome models, or bulk orders. These high-end models often require consultation for site planning and installation.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Model name or slug (typically ceremony or community)' },
        tier: { type: 'string', enum: ['sp', 'permanent'], description: 'Material tier preference' },
        quantity: { type: 'number', description: 'Number of units' },
        message: { type: 'string', description: 'Additional details about the project or requirements' }
      },
      required: ['model']
    },
    async execute(input) {
      var p = findProduct(input.model || '');
      if (!p) {
        return { content: [{ type: 'text', text: 'Product not found. Available: explorer, clan, legion, tribal, ceremony, community' }] };
      }

      var tier = input.tier || 'sp';
      var t = p.tiers[tier];

      return {
        content: [{ type: 'text', text: JSON.stringify({
          action: 'request_quote',
          model: p.name,
          tier: tier === 'sp' ? 'Semi-Permanent' : 'Permanent',
          estimatedPrice: t && t.price ? '$' + t.price.toFixed(2) + ' per unit' : 'Contact for pricing',
          quantity: input.quantity || 1,
          customerMessage: input.message || '',
          nextSteps: [
            'Visit ' + window.location.origin + '/contact/ to submit your quote request',
            'A NomadixGear sales representative will respond within 24-48 hours',
            'Custom colors available for Ceremony/Community Permanent tier',
            'Shipping and installation quotes provided separately'
          ]
        }, null, 2) }]
      };
    }
  }, { signal: signal });

  document.modelContext.registerTool({
    name: 'contact_sales',
    description: 'Open the NomadixGear sales contact flow. Use when the user needs human assistance, has complex requirements, or wants to discuss bulk orders, custom configurations, or installation.',
    inputSchema: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Reason for contacting sales (e.g. bulk order, custom colors, installation, partnership)' },
        modelsInterested: {
          type: 'array',
          items: { type: 'string' },
          description: 'Model names the user is interested in'
        }
      }
    },
    async execute(input) {
      return {
        content: [{ type: 'text', text: JSON.stringify({
          action: 'contact_sales',
          reason: input.reason || 'General inquiry',
          modelsInterested: input.modelsInterested || [],
          contactUrl: window.location.origin + '/contact/',
          email: 'sales@nomadixgear.com',
          responseTime: '24-48 hours',
          note: 'For Ceremony and Community models, a consultation is recommended to discuss site requirements and installation planning.'
        }, null, 2) }]
      };
    }
  }, { signal: signal });

})();
JS;
}
