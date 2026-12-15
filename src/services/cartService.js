import { apiConfig, apiRequest } from './apiClient';

const CART_STORAGE_KEY = 'shoeszon_cart';

function readLocalCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalCart(items) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export const cartService = {
  async getCart() {
    if (!apiConfig.useMock) {
      return apiRequest('/cart');
    }
    return readLocalCart();
  },

  async saveCart(items) {
    if (!apiConfig.useMock) {
      return apiRequest('/cart', {
        method: 'PUT',
        body: JSON.stringify({ items }),
      });
    }
    writeLocalCart(items);
    return items;
  },

  async clearCart() {
    if (!apiConfig.useMock) {
      return apiRequest('/cart', { method: 'DELETE' });
    }
    writeLocalCart([]);
    return [];
  },
};
