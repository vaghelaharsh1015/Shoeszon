import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import SizeGrid from '../product/SizeGrid';
import ProductDetailsAccordion from '../product/ProductDetailsAccordion';
import './CircularShoeCarousel.css';

const TRANSITION_MS = 520;

export default function CircularShoeCarousel({ products = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState(null);
  const [direction, setDirection] = useState('next');
  const [selectedSize, setSelectedSize] = useState(
    products[0]?.sizes?.[2] || products[0]?.sizes?.[0] || 42
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const lockRef = useRef(false);
  const timerRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const pointerStartXRef = useRef(null);

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const total = products.length;
  const activeProduct = products[activeIndex];
  const outgoingProduct =
    outgoingIndex !== null ? products[outgoingIndex] : null;

  useEffect(() => {
    if (!activeProduct) return;
    setSelectedSize((prev) =>
      activeProduct.sizes.includes(prev)
        ? prev
        : activeProduct.sizes[Math.floor(activeProduct.sizes.length / 2)] ||
          activeProduct.sizes[0]
    );
    setAddedFeedback(false);
  }, [activeIndex, activeProduct]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  if (!total) return null;

  const navigateTo = (targetIndex, forcedDirection) => {
    const normalized = ((targetIndex % total) + total) % total;
    if (normalized === activeIndex || lockRef.current) return;

    lockRef.current = true;

    let computedDirection = forcedDirection;
    if (!computedDirection) {
      const forwardDist = (normalized - activeIndex + total) % total;
      const backwardDist = (activeIndex - normalized + total) % total;
      computedDirection = forwardDist <= backwardDist ? 'next' : 'prev';
    }

    setDirection(computedDirection);
    setOutgoingIndex(activeIndex);
    setActiveIndex(normalized);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setOutgoingIndex(null);
      lockRef.current = false;
    }, TRANSITION_MS);
  };

  const handleNext = () => navigateTo(activeIndex + 1, 'next');
  const handlePrev = () => navigateTo(activeIndex - 1, 'prev');

  const handlePointerDown = (e) => {
    pointerStartXRef.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
  };

  const handlePointerUp = (e) => {
    if (pointerStartXRef.current === null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? null;
    if (endX === null) {
      pointerStartXRef.current = null;
      return;
    }
    const deltaX = endX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  const handleAddToBag = () => {
    if (!activeProduct || !selectedSize) return;
    addToCart(activeProduct, selectedSize, 1);
    setAddedFeedback(true);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setAddedFeedback(false), 1800);
  };

  const formatCounter = (num) => String(num).padStart(2, '0');
  const ringAngle = `${activeIndex * (360 / total)}deg`;
  const wishlisted = isWishlisted(activeProduct.id);

  return (
    <section className="showcase-section" aria-label="3D Sneaker Showcase">
      <div className="container">
        <div className="showcase-grid">
          {/* Left Side: 3D Circular Stage + Thumbnails */}
          <div className="carousel-column">
            <div
              className="carousel-stage"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onTouchStart={handlePointerDown}
              onTouchEnd={handlePointerUp}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') handleNext();
                if (e.key === 'ArrowLeft') handlePrev();
              }}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="3D Circular Sneaker Carousel"
            >
              <div className="stage-top-bar">
                <div className="slide-counter">
                  <span>{formatCounter(activeIndex + 1)}</span>
                  <span className="slide-counter-muted">
                    {' '}
                    / {formatCounter(total)}
                  </span>
                </div>
                <span className="stage-badge">{activeProduct.category}</span>
              </div>

              {/* Architectural Orbital Rings */}
              <div
                className="orbital-ring"
                style={{ '--ring-angle': ringAngle }}
                aria-hidden="true"
              />
              <div className="orbital-ring-inner" aria-hidden="true" />

              {/* Outgoing Sneaker (3D Circular Exit) */}
              {outgoingProduct && (
                <div
                  key={`out-${outgoingProduct.id}-${activeIndex}`}
                  className={`shoe-layer ${
                    direction === 'next' ? 'shoe-exit-next' : 'shoe-exit-prev'
                  }`}
                  aria-hidden="true"
                >
                  <div className="shoe-img-wrap">
                    <img
                      src={outgoingProduct.mainImage}
                      alt=""
                      className="shoe-hero-img sneaker-cutout"
                    />
                  </div>
                </div>
              )}

              {/* Active / Incoming Sneaker */}
              <div
                key={`in-${activeProduct.id}`}
                className={`shoe-layer ${
                  outgoingProduct
                    ? direction === 'next'
                      ? 'shoe-enter-next'
                      : 'shoe-enter-prev'
                    : 'shoe-idle'
                }`}
              >
                <div className="shoe-img-wrap">
                  <div className="shoe-floor-shadow" aria-hidden="true" />
                  <img
                    src={activeProduct.mainImage}
                    alt={`${activeProduct.brand} ${activeProduct.name}`}
                    className="shoe-hero-img sneaker-cutout"
                  />
                </div>
              </div>

              {/* Prev / Next Navigation Arrows */}
              <div className="stage-controls">
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  onClick={handlePrev}
                  aria-label="Previous sneaker"
                >
                  <ChevronLeft size={19} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  onClick={handleNext}
                  aria-label="Next sneaker"
                >
                  <ChevronRight size={19} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Clickable Thumbnail Gallery */}
            <div
              className="thumbnail-strip"
              role="tablist"
              aria-label="Sneaker thumbnails"
            >
              {products.map((product, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Select ${product.name}`}
                    className={`thumb-btn ${isActive ? 'active' : ''}`}
                    onClick={() => navigateTo(idx)}
                  >
                    <span className="thumb-index">
                      {formatCounter(idx + 1)}
                    </span>
                    <img
                      src={product.mainImage}
                      alt={product.name}
                      className="sneaker-cutout"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Side: Synchronized Product Details */}
          <div className="showcase-info">
            <div>
              <div className="showcase-meta-row">
                <span>{activeProduct.brand}</span>
                <span>{activeProduct.stockStatus}</span>
              </div>

              <h1 className="showcase-title">{activeProduct.name}</h1>

              <div className="showcase-price-row">
                <span className="showcase-price">${activeProduct.price}</span>
                <span className="showcase-color">{activeProduct.color}</span>
              </div>
            </div>

            <SizeGrid
              sizes={activeProduct.sizes}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
            />

            <div className="showcase-actions">
              <button
                type="button"
                className="btn btn-primary add-bag-btn"
                onClick={handleAddToBag}
              >
                {addedFeedback ? (
                  <>
                    <Check size={17} /> Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag size={17} /> Add to Bag — ${activeProduct.price}
                  </>
                )}
              </button>

              <button
                type="button"
                className={`wish-circle-btn ${wishlisted ? 'active' : ''}`}
                onClick={() => toggleWishlist(activeProduct)}
                aria-label={
                  wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                }
              >
                <Heart
                  size={19}
                  strokeWidth={1.75}
                  fill={wishlisted ? '#0d0d0d' : 'none'}
                />
              </button>
            </div>

            {addedFeedback && (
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
                  {activeProduct.name} (EU {selectedSize}) added to your bag.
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

            <ProductDetailsAccordion product={activeProduct} defaultOpen />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>Complimentary express shipping over $250</span>
              <Link
                to={`/product/${activeProduct.id}`}
                style={{
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                Full Specifications
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
