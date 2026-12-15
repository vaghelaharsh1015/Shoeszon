import { apiConfig, apiRequest } from './apiClient';

const WISHLIST_STORAGE_KEY = 'shoeszon_wishlist';

function readLocalWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalWishlist(items) {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
}

export const wishlistService = {
  async getWishlist() {
    if (!apiConfig.useMock) {
      return apiRequest('/wishlist');
    }
    return readLocalWishlist();
  },

  async saveWishlist(items) {
    if (!apiConfig.useMock) {
      return apiRequest('/wishlist', {
        method: 'PUT',
        body: JSON.stringify({ items }),
      });
    }
    writeLocalWishlist(items);
    return items;
  },
};
