import { apiConfig, apiRequest, simulateNetworkDelay } from './apiClient';

const USER_STORAGE_KEY = 'shoeszon_user';
const TOKEN_STORAGE_KEY = 'shoeszon_token';
const MOCK_USERS_KEY = 'shoeszon_mock_users';

function getMockUsers() {
  try {
    const raw = localStorage.getItem(MOCK_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const authService = {
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async login({ email, password }) {
    if (!apiConfig.useMock) {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      return data.user;
    }

    await simulateNetworkDelay(250);
    const normalizedEmail = email.trim().toLowerCase();
    const users = getMockUsers();
    const existing = users.find((u) => u.email === normalizedEmail);

    if (existing && existing.password !== password) {
      throw new Error('Invalid email or password');
    }

    const user = existing
      ? { id: existing.id, name: existing.name, email: existing.email }
      : {
          id: `usr-${Date.now()}`,
          name: normalizedEmail.split('@')[0],
          email: normalizedEmail,
        };

    localStorage.setItem(TOKEN_STORAGE_KEY, 'mock-jwt-token');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  async signup({ name, email, password }) {
    if (!apiConfig.useMock) {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      return data.user;
    }

    await simulateNetworkDelay(280);
    const normalizedEmail = email.trim().toLowerCase();
    const users = getMockUsers();

    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...users, newUser]));
    const publicUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    };
    localStorage.setItem(TOKEN_STORAGE_KEY, 'mock-jwt-token');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(publicUser));
    return publicUser;
  },

  logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },
};
