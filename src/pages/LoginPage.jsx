import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, loading, error, clearError, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/shop';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch {
      // Handled by AuthContext error state
    }
  };

  return (
    <div className="container page-shell">
      <div
        style={{
          maxWidth: '440px',
          margin: '32px auto',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-md)',
          padding: '40px 32px',
        }}
      >
        <h1
          className="page-title"
          style={{ fontSize: '1.75rem', marginBottom: '8px' }}
        >
          Sign In
        </h1>
        <p
          style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            marginBottom: isDemoMode ? '14px' : '28px',
          }}
        >
          Access your saved silhouettes and order history.
        </p>

        {isDemoMode && (
          <p
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              padding: '8px 12px',
              backgroundColor: 'var(--bg-stage)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '20px',
            }}
          >
            Demo Mode: Accounts are stored locally in your browser. Please sign
            up first if you have not created a demo account yet.
          </p>
        )}

        {error && (
          <div
            role="alert"
            style={{
              padding: '12px 14px',
              marginBottom: '20px',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8125rem',
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              className="form-input"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => {
                clearError();
                setEmail(e.target.value);
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                clearError();
                setPassword(e.target.value);
              }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ marginTop: '6px' }}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p
          style={{
            marginTop: '24px',
            fontSize: '0.8125rem',
            color: 'var(--text-secondary)',
            textAlign: 'center',
          }}
        >
          New to SHOESZON?{' '}
          <Link
            to="/signup"
            style={{
              color: 'var(--text-primary)',
              fontWeight: 600,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
