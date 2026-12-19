import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice } from '../../utils/formatPrice';

export default function ProductCard({ product }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [imgError, setImgError] = useState(false);
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link
          to={`/product/${product.id}`}
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {imgError ? (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Image unavailable
            </span>
          ) : (
            <img
              src={product.mainImage}
              alt={product.name}
              className="sneaker-cutout"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          )}
        </Link>

        <button
          type="button"
          className={`product-card-wish ${wishlisted ? 'active' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
        >
          <Heart
            size={16}
            strokeWidth={1.75}
            fill={wishlisted ? '#0d0d0d' : 'none'}
          />
        </button>
      </div>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.brand}</span>
          <span>{product.category}</span>
        </div>

        <Link to={`/product/${product.id}`} className="product-card-title">
          {product.name}
        </Link>

        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          {product.color}
        </p>

        <div className="product-card-bottom">
          <span className="product-card-price">{formatPrice(product.price)}</span>
          <Link
            to={`/product/${product.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            View →
          </Link>
        </div>
      </div>
    </article>
  );
}
