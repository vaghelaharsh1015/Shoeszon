import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, ShoppingBag } from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../utils/formatPrice';
import { logActivity } from '../utils/activityLogger';
import VerticalMiniCarousel from '../components/carousel/VerticalMiniCarousel';
import SizeGrid from '../components/product/SizeGrid';
import ProductDetailsAccordion from '../components/product/ProductDetailsAccordion';
import ProductCard from '../components/common/ProductCard';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [activeImg, setActiveImg] = useState('');
  const [imgError, setImgError] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  const addedTimerRef = useRef(null);
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  // Fetch the full catalog once for the mini 3D carousel & related products
  useEffect(() => {
    let active = true;
    productService
      .getAllProducts()
      .then((all) => {
        if (active) setAllProducts(all);
      })
      .catch((err) => {
        logActivity(
          'PRODUCT',
          'Failed to load product catalog',
          { reason: err.message },
          'error'
        );
      });
    return () => {
      active = false;
    };
  }, []);

  // Load/resolve the active product when route id changes
  useEffect(() => {
    let active = true;
    setLoading(true);
    setAdded(false);
    setImgError(false);

    productService
      .getProductById(id)
      .then((found) => {
        if (!active) return;
        setProduct(found);
        setActiveImg(found.mainImage);
        setSelectedSize(
          found.sizes[Math.floor(found.sizes.length / 2)] || found.sizes[0]
        );
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setProduct(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  if (loading) return <Loader label="Loading sneaker..." />;

  if (!product) {
    return (
      <div className="container page-shell">
        <EmptyState
          title="Sneaker Not Found"
          description="The requested silhouette could not be located in our archive."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const isOutOfStock =
    product.stockCount <= 0 || product.stockStatus === 'Out of Stock';
  const gallery = product.thumbnails?.length
    ? product.thumbnails
    : [product.mainImage];
  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = () => {
    if (!selectedSize || isOutOfStock) return;
    addToCart(product, selectedSize, 1);
    setAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="container page-shell">
      <div style={{ marginBottom: '24px' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.8125rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
          }}
        >
          <ArrowLeft size={15} /> Back to 3D Showcase
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '48px',
          alignItems: 'start',
        }}
      >
        {/* Left: Vertical Mini 3D Carousel + Large Main Shoe Image */}
        <div
          style={{
            display: 'flex',
            gap: '18px',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <VerticalMiniCarousel
            products={allProducts}
            activeProductId={product.id}
            onSelectProduct={(shoe) => {
              logActivity('PRODUCT', 'Selected shoe from mini 3D carousel', {
                productId: shoe.id,
                name: shoe.name,
              });
              navigate(`/product/${shoe.id}`);
            }}
          />

          <div
            style={{
              flex: '1 1 280px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div
              style={{
                backgroundColor: 'var(--bg-stage)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-lg)',
                minHeight: '440px',
                padding: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {imgError ? (
                <span
                  style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}
                >
                  Image unavailable
                </span>
              ) : (
                <img
                  key={activeImg || product.id}
                  src={activeImg || product.mainImage}
                  alt={`${product.brand} ${product.name}`}
                  className="sneaker-cutout"
                  style={{
                    width: '90%',
                    maxHeight: '360px',
                    objectFit: 'contain',
                  }}
                  onError={() => setImgError(true)}
                />
              )}
            </div>

            {gallery.length > 1 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '10px',
                }}
              >
                {gallery.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      setActiveImg(img);
                    }}
                    style={{
                      aspectRatio: '1.35 / 1',
                      backgroundColor: 'var(--bg-surface)',
                      border: `1px solid ${
                        (activeImg || product.mainImage) === img
                          ? 'var(--border-strong)'
                          : 'var(--border-light)'
                      }`,
                      borderRadius: 'var(--radius-sm)',
                      padding: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={img}
                      alt={`${product.name} angle ${i + 1}`}
                      className="sneaker-cutout"
                      style={{
                        width: '85%',
                        height: '85%',
                        objectFit: 'contain',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Synchronized Product Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
              }}
            >
              <span>{product.brand}</span>
              <span>
                {product.stockStatus} ({product.stockCount} pairs)
              </span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2rem, 3.5vw, 3rem)',
                fontWeight: 800,
                textTransform: 'uppercase',
                marginTop: '8px',
                lineHeight: 1.05,
              }}
            >
              {product.name}
            </h1>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginTop: '14px',
                paddingBottom: '18px',
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>
                {formatPrice(product.price)}
              </span>
              <span
                style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}
              >
                {product.color}
              </span>
            </div>
          </div>

          <p
            style={{
              fontSize: '0.9375rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.65,
            }}
          >
            {product.description}
          </p>

          <SizeGrid
            sizes={product.sizes}
            selectedSize={selectedSize}
            onSelectSize={(size) => {
              logActivity('PRODUCT', 'Selected shoe size', {
                productId: product.id,
                name: product.name,
                size,
              });
              setSelectedSize(size);
            }}
          />

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, height: '54px' }}
              disabled={isOutOfStock || !selectedSize}
              onClick={handleAdd}
            >
              {isOutOfStock ? (
                'Out of Stock'
              ) : added ? (
                <>
                  <Check size={17} /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag size={17} /> Add to Bag —{' '}
                  {formatPrice(product.price)}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              style={{
                width: '54px',
                height: '54px',
                borderRadius: 'var(--radius-pill)',
                border: `1px solid ${
                  wishlisted ? 'var(--border-strong)' : 'var(--border-medium)'
                }`,
                backgroundColor: 'var(--bg-surface)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Heart
                size={19}
                fill={wishlisted ? '#0d0d0d' : 'none'}
                strokeWidth={1.75}
              />
            </button>
          </div>

          {added && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-surface)',
                fontSize: '0.8125rem',
              }}
            >
              <span>
                {product.name} (EU {selectedSize}) added to your bag.
              </span>
              <Link
                to="/cart"
                style={{
                  fontWeight: 600,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                View Bag
              </Link>
            </div>
          )}

          <ProductDetailsAccordion product={product} />
        </div>
      </div>

      {/* Related Sneakers */}
      {related.length > 0 && (
        <section style={{ marginTop: '72px' }}>
          <div className="page-header" style={{ marginBottom: '28px' }}>
            <h2 className="page-title" style={{ fontSize: '1.5rem' }}>
              You May Also Like
            </h2>
          </div>
          <div className="products-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
