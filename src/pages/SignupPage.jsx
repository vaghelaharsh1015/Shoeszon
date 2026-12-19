import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { signup, loading, error, clearError, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/shop';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signup({ name, email, password });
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
          Create Account
        </h1>
        <p
          style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            marginBottom: isDemoMode ? '14px' : '28px',
          }}
        >
          Join SHOESZON for early access to architectural drops.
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
            Demo Mode: Local browser session only (not connected to a live
            server).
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
            <label htmlFor="signup-name" className="form-label">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              className="form-input"
              placeholder="Alex Mercer"
              value={name}
              onChange={(e) => {
                clearError();
                setName(e.target.value);
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="signup-email" className="form-label">
              Email Address
            </label>
            <input
              id="signup-email"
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
            <label htmlFor="signup-password" className="form-label">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={6}
              className="form-input"
              placeholder="Minimum 6 characters"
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
            {loading ? 'Creating Account...' : 'Create Account'}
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
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: 'var(--text-primary)',
              fontWeight: 600,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
