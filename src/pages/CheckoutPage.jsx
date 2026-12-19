import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';
import { logActivity } from '../utils/activityLogger';
import EmptyState from '../components/common/EmptyState';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutPage() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [error, setError] = useState('');

  if (confirmedOrder) {
    return (
      <div className="container page-shell">
        <div
          style={{
            maxWidth: '540px',
            margin: '32px auto',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '48px 32px',
            textAlign: 'center',
          }}
        >
          <CheckCircle2
            size={42}
            strokeWidth={1.5}
            style={{ margin: '0 auto 16px' }}
          />
          {confirmedOrder.isDemoOrder && (
            <span
              style={{
                display: 'inline-block',
                marginBottom: '12px',
                padding: '4px 10px',
                fontSize: '0.6875rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-pill)',
              }}
            >
              Demo / Simulated Order
            </span>
          )}
          <h1
            className="page-title"
            style={{ fontSize: '1.75rem', marginBottom: '10px' }}
          >
            Order Confirmed
          </h1>
          <p
            style={{
              fontSize: '0.9375rem',
              color: 'var(--text-secondary)',
              marginBottom: '20px',
            }}
          >
            Thank you, {confirmedOrder.shippingAddress.fullName}. Reference{' '}
            <strong>{confirmedOrder.id}</strong> has been recorded
            {confirmedOrder.isDemoOrder
              ? ' (simulated checkout — no payment was processed).'
              : '.'}
          </p>
          <div
            style={{
              padding: '16px',
              backgroundColor: 'var(--bg-stage)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              marginBottom: '28px',
            }}
          >
            Order Total: <strong>{formatPrice(confirmedOrder.total)}</strong>
          </div>
          <Link to="/shop" className="btn btn-primary">
            Continue Exploring
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container page-shell">
        <EmptyState
          title="Nothing to Checkout"
          description="Add sneakers to your shopping bag before proceeding to checkout."
          actionLabel="Return to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const validateForm = () => {
    if (!form.fullName.trim()) return 'Full name is required.';
    if (!EMAIL_REGEX.test(form.email.trim()))
      return 'Please enter a valid email address.';
    if (!form.address.trim()) return 'Street address is required.';
    if (!form.city.trim()) return 'City is required.';
    if (!form.postalCode.trim()) return 'Postal code is required.';
    if (!form.country.trim()) return 'Country is required.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const order = await orderService.createOrder({
        items,
        subtotal,
        shipping,
        total,
        shippingAddress: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
      });

      logActivity('ORDER', 'Order placed successfully', {
        orderId: order.id,
        total: order.total,
        itemCount: items.length,
      });

      try {
        await clearCart();
      } catch (clearErr) {
        logActivity(
          'ORDER',
          'Order created but cart clear failed',
          { orderId: order.id, reason: clearErr.message },
          'warn'
        );
      }

      setConfirmedOrder(order);
    } catch (err) {
      logActivity(
        'ORDER',
        'Order placement failed',
        { reason: err.message },
        'error'
      );
      setError(err.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">Express dispatch & insured delivery</p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '40px',
          alignItems: 'start',
        }}
      >
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.125rem',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            Shipping Destination
          </h2>

          {error && (
            <div
              role="alert"
              style={{
                padding: '12px',
                border: '1px solid var(--border-strong)',
                fontSize: '0.8125rem',
              }}
            >
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="chk-name" className="form-label">
              Full Name
            </label>
            <input
              id="chk-name"
              required
              className="form-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="chk-email" className="form-label">
              Email
            </label>
            <input
              id="chk-email"
              type="email"
              required
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="chk-address" className="form-label">
              Street Address
            </label>
            <input
              id="chk-address"
              required
              className="form-input"
              placeholder="142 Mercer Street, Apt 4B"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
            }}
          >
            <div className="form-group">
              <label htmlFor="chk-city" className="form-label">
                City
              </label>
              <input
                id="chk-city"
                required
                className="form-input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="chk-zip" className="form-label">
                Postal Code
              </label>
              <input
                id="chk-zip"
                required
                className="form-input"
                value={form.postalCode}
                onChange={(e) =>
                  setForm({ ...form, postalCode: e.target.value })
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="chk-country" className="form-label">
              Country
            </label>
            <input
              id="chk-country"
              required
              className="form-input"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
            style={{ marginTop: '8px' }}
          >
            {submitting
              ? 'Placing Order...'
              : `Place Demo Order — ${formatPrice(total)}`}
          </button>
        </form>

        <aside
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.125rem',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            Bag Summary ({items.length})
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.875rem',
                }}
              >
                <span>
                  {item.name} (EU {item.size}) × {item.quantity}
                </span>
                <span style={{ fontWeight: 600 }}>
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border-light)',
              paddingTop: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '0.9375rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span>
                {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 700,
                fontSize: '1.125rem',
                paddingTop: '8px',
                borderTop: '1px solid var(--border-light)',
              }}
            >
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
