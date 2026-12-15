import { DEMO_PRODUCTS } from '../data/products';
import { apiConfig, apiRequest, simulateNetworkDelay } from './apiClient';

export const productService = {
  async getAllProducts(filters = {}) {
    if (!apiConfig.useMock) {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.category && filters.category !== 'All') {
        params.set('category', filters.category);
      }
      if (filters.brand && filters.brand !== 'All') {
        params.set('brand', filters.brand);
      }
      if (filters.sort) params.set('sort', filters.sort);
      const query = params.toString();
      return apiRequest(`/products${query ? `?${query}` : ''}`);
    }

    await simulateNetworkDelay(80);
    let results = [...DEMO_PRODUCTS];

    if (filters.search) {
      const q = filters.search.trim().toLowerCase();
      results = results.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.color.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );
    }

    if (filters.category && filters.category !== 'All') {
      results = results.filter((item) => item.category === filters.category);
    }

    if (filters.brand && filters.brand !== 'All') {
      results = results.filter((item) => item.brand === filters.brand);
    }

    if (filters.sort === 'price-asc') {
      results.sort((a, b) => a.price - b.price);
    } else if (filters.sort === 'price-desc') {
      results.sort((a, b) => b.price - a.price);
    } else if (filters.sort === 'name-asc') {
      results.sort((a, b) => a.name.localeCompare(b.name));
    }

    return results;
  },

  async getProductById(id) {
    if (!apiConfig.useMock) {
      return apiRequest(`/products/${id}`);
    }

    await simulateNetworkDelay(60);
    const product = DEMO_PRODUCTS.find(
      (item) => item.id === id || item._id === id || item.slug === id
    );
    if (!product) {
      throw new Error('Product not found');
    }
    return product;
  },

  getFilterOptions() {
    const categories = ['All', ...new Set(DEMO_PRODUCTS.map((p) => p.category))];
    const brands = ['All', ...new Set(DEMO_PRODUCTS.map((p) => p.brand))];
    return { categories, brands };
  },
};
