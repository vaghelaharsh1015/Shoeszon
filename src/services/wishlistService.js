import { DEMO_PRODUCTS } from '../data/products';
import { apiConfig, apiRequest } from './apiClient';

const WISHLIST_STORAGE_KEY = 'shoeszon_wishlist';

function normalizeToIds(rawList) {
  if (!Array.isArray(rawList)) return [];
  const validIds = new Set(DEMO_PRODUCTS.map((p) => p.id));
  const ids = rawList
    .map((entry) => (typeof entry === 'string' ? entry : entry?.id))
    .filter((id) => id && validIds.has(id));
  return [...new Set(ids)];
}

function readLocalWishlistIds() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? normalizeToIds(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function writeLocalWishlistIds(ids) {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
}

export const wishlistService = {
  async getWishlist() {
    if (!apiConfig.useMock) {
      return apiRequest('/wishlist');
    }
    return readLocalWishlistIds();
  },

  async saveWishlist(productIds) {
    const normalized = normalizeToIds(productIds);
    if (!apiConfig.useMock) {
      return apiRequest('/wishlist', {
        method: 'PUT',
        body: JSON.stringify({ items: normalized }),
      });
    }
    writeLocalWishlistIds(normalized);
    return normalized;
  },

  async clearWishlist() {
    if (!apiConfig.useMock) {
      return apiRequest('/wishlist', { method: 'DELETE' });
    }
    writeLocalWishlistIds([]);
    return [];
  },
};
