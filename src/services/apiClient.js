const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const USE_MOCK_API =
  String(import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() !== 'false';

export const apiConfig = {
  baseUrl: API_BASE_URL,
  useMock: USE_MOCK_API,
};

/**
 * Centralized HTTP client ready for Express/MongoDB backend integration.
 * Automatically attaches JWT bearer token when present in localStorage.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('shoeszon_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export function simulateNetworkDelay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
