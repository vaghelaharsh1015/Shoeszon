import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';
import { logActivity } from '../utils/activityLogger';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = async (credentials) => {
    setLoading(true);
    setError('');
    try {
      const loggedInUser = await authService.login(credentials);
      setUser(loggedInUser);
      logActivity('AUTH', 'User signed in', { email: loggedInUser.email });
      return loggedInUser;
    } catch (err) {
      logActivity('AUTH', 'Sign in failed', { error: err.message });
      setError(err.message || 'Unable to sign in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (payload) => {
    setLoading(true);
    setError('');
    try {
      const newUser = await authService.signup(payload);
      setUser(newUser);
      logActivity('AUTH', 'Account created', { email: newUser.email });
      return newUser;
    } catch (err) {
      logActivity('AUTH', 'Signup failed', { error: err.message });
      setError(err.message || 'Unable to create account');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logActivity('AUTH', 'User signed out', { email: user?.email });
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        error,
        clearError: () => setError(''),
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
