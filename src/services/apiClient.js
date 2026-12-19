const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Mock mode defaults to true ONLY in development; never silently mock in production.
const USE_MOCK_API = import.meta.env.DEV
  ? String(import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() !== 'false'
  : String(import.meta.env.VITE_USE_MOCK_API ?? 'false').toLowerCase() === 'true';

const REQUEST_TIMEOUT_MS = 15000;

export const apiConfig = {
  baseUrl: API_BASE_URL,
  useMock: USE_MOCK_API,
};

/**
 * Centralized HTTP client ready for Express/MongoDB backend integration.
 * Attaches JWT bearer token, enforces a 15s timeout, handles 204 empty
 * responses, and clears session state on 401 Unauthorized.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('shoeszon_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (response.status === 401) {
      localStorage.removeItem('shoeszon_token');
      localStorage.removeItem('shoeszon_user');
      window.dispatchEvent(new CustomEvent('shoeszon:unauthorized'));
    }

    if (response.status === 204) {
      return null;
    }

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    const data =
      text && contentType.includes('application/json') ? JSON.parse(text) : text || null;

    if (!response.ok) {
      const message =
        (typeof data === 'object' && data?.message) ||
        `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function simulateNetworkDelay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
