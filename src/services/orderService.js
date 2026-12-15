import { apiConfig, apiRequest, simulateNetworkDelay } from './apiClient';

const ORDERS_STORAGE_KEY = 'shoeszon_orders';

export const orderService = {
  async createOrder(orderPayload) {
    if (!apiConfig.useMock) {
      return apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });
    }

    await simulateNetworkDelay(350);
    const order = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      ...orderPayload,
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem(ORDERS_STORAGE_KEY) || '[]'
      );
      localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify([order, ...existing])
      );
    } catch {
      // Ignore storage errors for order history
    }

    return order;
  },
};
