import { apiConfig, apiRequest, simulateNetworkDelay } from './apiClient';

const USER_STORAGE_KEY = 'shoeszon_user';
const TOKEN_STORAGE_KEY = 'shoeszon_token';
const MOCK_USERS_KEY = 'shoeszon_mock_users';

// DEMO-ONLY: Client-side salted SHA-256 hashing is used strictly to avoid
// storing plain-text passwords in localStorage during mock mode.
// Real password hashing (bcrypt/argon2) and JWT signing MUST run server-side.
async function hashPasswordDemo(password, saltHex) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${saltHex}:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSaltHex() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getMockUsers() {
  try {
    const raw = localStorage.getItem(MOCK_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const authService = {
  isDemoMode: apiConfig.useMock,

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

    // Reject unregistered emails in demo mode (no auto-creation)
    if (!existing || !existing.salt || !existing.passwordHash) {
      throw new Error('Invalid email or password');
    }

    const candidateHash = await hashPasswordDemo(password, existing.salt);
    if (candidateHash !== existing.passwordHash) {
      throw new Error('Invalid email or password');
    }

    const publicUser = {
      id: existing.id,
      name: existing.name,
      email: existing.email,
    };

    localStorage.setItem(TOKEN_STORAGE_KEY, 'demo-local-session-only');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(publicUser));
    return publicUser;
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

    const salt = generateSaltHex();
    const passwordHash = await hashPasswordDemo(password, salt);

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      salt,
      passwordHash,
    };

    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...users, newUser]));
    const publicUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    };
    localStorage.setItem(TOKEN_STORAGE_KEY, 'demo-local-session-only');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(publicUser));
    return publicUser;
  },

  logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },
};
