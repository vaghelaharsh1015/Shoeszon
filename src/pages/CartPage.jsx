import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';
import EmptyState from '../components/common/EmptyState';

export default function CartPage() {
  const {
    items,
    subtotal,
    shipping,
    total,
    totalCount,
    updateQuantity,
    removeFromCart,
  } = useCart();

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shopping Bag</h1>
          <p className="page-subtitle">
            {totalCount} {totalCount === 1 ? 'item' : 'items'}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your Bag Is Empty"
          description="Explore our 3D showcase or sneaker archive to add your first pair."
          actionLabel="Browse Sneakers"
          actionTo="/shop"
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '40px',
            alignItems: 'start',
          }}
        >
          {/* Cart Items */}
          <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '110px 1fr auto',
                  gap: '20px',
                  alignItems: 'center',
                  padding: '20px',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <Link
                  to={`/product/${item.productId}`}
                  style={{
                    backgroundColor: 'var(--bg-stage)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px',
                    aspectRatio: '1.15 / 1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="sneaker-cutout"
                    style={{ width: '90%', height: '90%', objectFit: 'contain' }}
                  />
                </Link>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {item.brand}
                  </span>
                  <Link
                    to={`/product/${item.productId}`}
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '1rem',
                      textTransform: 'uppercase',
                    }}
                  >
                    {item.name}
                  </Link>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    Size EU {item.size} · {item.color}
                  </span>

                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginTop: '10px',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-pill)',
                      padding: '4px 10px',
                      width: 'fit-content',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.size, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, minWidth: '18px', textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= (item.stockCount ?? 99)}
                      onClick={() =>
                        updateQuantity(item.productId, item.size, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    height: '100%',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '1rem' }}>
                    {formatPrice(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.size)}
                    aria-label={`Remove ${item.name}`}
                    style={{ color: 'var(--text-muted)', padding: '6px' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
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
              Order Summary
            </h2>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.9375rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.9375rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Express Shipping</span>
              <span>
                {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
              </span>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-light)',
                paddingTop: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.125rem',
                fontWeight: 600,
              }}
            >
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            <Link to="/checkout" className="btn btn-primary btn-full">
              Proceed to Checkout
            </Link>

            <Link to="/shop" className="btn btn-secondary btn-full">
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
