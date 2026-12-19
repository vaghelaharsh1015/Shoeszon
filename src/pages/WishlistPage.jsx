import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';
import EmptyState from '../components/common/EmptyState';

export default function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToBag = (product) => {
    const defaultSize = product.sizes?.[2] || product.sizes?.[0] || 42;
    addToCart(product, defaultSize, 1);
    removeFromWishlist(product.id);
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Wishlist</h1>
          <p className="page-subtitle">
            {items.length} {items.length === 1 ? 'saved pair' : 'saved pairs'}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No Saved Sneakers"
          description="Save silhouettes you love to compare details or move them to your bag later."
          actionLabel="Explore Sneakers"
          actionTo="/shop"
        />
      ) : (
        <div className="products-grid">
          {items.map((product) => (
            <article key={product.id} className="product-card">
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
                  <img
                    src={product.mainImage}
                    alt={product.name}
                    className="sneaker-cutout"
                  />
                </Link>
                <button
                  type="button"
                  className="product-card-wish"
                  onClick={() => removeFromWishlist(product.id)}
                  aria-label={`Remove ${product.name} from wishlist`}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="product-card-body">
                <div className="product-card-meta">
                  <span>{product.brand}</span>
                  <span>{formatPrice(product.price)}</span>
                </div>
                <Link
                  to={`/product/${product.id}`}
                  className="product-card-title"
                >
                  {product.name}
                </Link>
                <p
                  style={{
                    fontSize: '0.8125rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '12px',
                  }}
                >
                  {product.color}
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  style={{ marginTop: 'auto', padding: '12px 18px' }}
                  onClick={() => handleMoveToBag(product)}
                >
                  <ShoppingBag size={15} /> Move to Bag
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
