import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEMO_PRODUCTS } from '../src/data/products.js';
import {
  calculateCartTotals,
  clampQuantity,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../src/utils/cartUtils.js';
import { computeOrbitStep, normalizeAngle } from '../src/utils/orbitMath.js';
import { formatPrice } from '../src/utils/formatPrice.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

describe('Product Data & Image Integrity', () => {
  it('contains 7 unique products with valid, isolated image paths', () => {
    assert.equal(DEMO_PRODUCTS.length, 7);

    const ids = new Set();
    const slugs = new Set();

    for (const product of DEMO_PRODUCTS) {
      assert.ok(product.id, 'Product must have id');
      assert.ok(product.slug, 'Product must have slug');
      assert.ok(!ids.has(product.id), `Duplicate id: ${product.id}`);
      assert.ok(!slugs.has(product.slug), `Duplicate slug: ${product.slug}`);
      ids.add(product.id);
      slugs.add(product.slug);

      assert.ok(
        Array.isArray(product.thumbnails) && product.thumbnails.length >= 1
      );
      for (const thumb of product.thumbnails) {
        assert.equal(
          thumb,
          product.mainImage,
          `${product.id} thumbnail must match its own mainImage`
        );
        const diskPath = path.join(publicDir, thumb.replace(/^\//, ''));
        assert.ok(
          fs.existsSync(diskPath),
          `Missing image file on disk: ${diskPath}`
        );
      }
    }
  });
});

describe('Cart Utils', () => {
  it('clamps quantity between 1 and stockCount', () => {
    assert.equal(clampQuantity(0, 10), 1);
    assert.equal(clampQuantity(-3, 10), 1);
    assert.equal(clampQuantity(5, 10), 5);
    assert.equal(clampQuantity(25, 4), 4);
  });

  it('calculates subtotal, shipping, and total accurately', () => {
    assert.deepEqual(calculateCartTotals([]), {
      subtotal: 0,
      shipping: 0,
      total: 0,
      totalCount: 0,
    });

    const underThreshold = calculateCartTotals([{ price: 210, quantity: 1 }]);
    assert.equal(underThreshold.subtotal, 210);
    assert.equal(underThreshold.shipping, STANDARD_SHIPPING_FEE);
    assert.equal(underThreshold.total, 210 + STANDARD_SHIPPING_FEE);

    const overThreshold = calculateCartTotals([
      { price: FREE_SHIPPING_THRESHOLD, quantity: 1 },
    ]);
    assert.equal(overThreshold.shipping, 0);
    assert.equal(overThreshold.total, FREE_SHIPPING_THRESHOLD);
  });
});

describe('Orbit Math & Price Formatting', () => {
  it('normalizes angles into [-180, 180] and computes 7-item step', () => {
    assert.equal(normalizeAngle(360), 0);
    assert.equal(normalizeAngle(270), -90);
    assert.equal(normalizeAngle(-270), 90);
    assert.ok(Math.abs(computeOrbitStep(7) - 360 / 7) < 0.001);
  });

  it('formats USD currency consistently', () => {
    assert.equal(formatPrice(245), '$245');
    assert.equal(formatPrice(245.5), '$245.50');
  });
});
