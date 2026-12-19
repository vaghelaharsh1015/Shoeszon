import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import ProductDetailsAccordion from '../product/ProductDetailsAccordion';
import { logActivity } from '../../utils/activityLogger';
import './Circular360Carousel.css';

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

export default function Circular360Carousel({ products = [] }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const total = products.length;
  const stepAngle = total > 0 ? 360 / total : 51.42857;

  // Open directly in 3D Diagonal Orbit Carousel mode on Home page
  const [mode, setMode] = useState('orbit');
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeThumb, setActiveThumb] = useState('');
  const [selectedSize, setSelectedSize] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [displayAngle, setDisplayAngle] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const containerRef = useRef(null);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const dragStartXRef = useRef(null);
  const dragDeltaRef = useRef(0);
  const wasDraggingRef = useRef(false);
  const feedbackTimerRef = useRef(null);

  const activeProduct = products[activeIndex];

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!activeProduct) return;
    setActiveThumb(activeProduct.mainImage);
    setSelectedSize(null);
    setAddedFeedback(false);
  }, [activeIndex, activeProduct]);

  // Smooth orbital interpolation when in 'orbit' mode
  useEffect(() => {
    if (mode !== 'orbit' || !total) return;
    let frameId;

    const tick = () => {
      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) > 0.01) {
        currentAngleRef.current += diff * 0.13;
        setDisplayAngle(currentAngleRef.current);

        const idx =
          ((Math.round(currentAngleRef.current / stepAngle) % total) + total) %
          total;
        setActiveIndex(idx);
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [mode, stepAngle, total]);

  // Mouse wheel switches from 'detail' -> 'orbit' and rotates through the diagonal 3D arc
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !total) return;

    const handleWheel = (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 4) return;
      e.preventDefault();

      if (mode === 'detail') {
        const startAngle = activeIndex * stepAngle;
        targetAngleRef.current = startAngle - delta * 0.25;
        currentAngleRef.current = startAngle;
        setDisplayAngle(startAngle);
        setMode('orbit');
      } else {
        targetAngleRef.current -= delta * 0.3;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [mode, activeIndex, stepAngle, total]);

  // Log when active shoe in the 3D orbit changes
  useEffect(() => {
    if (!activeProduct) return;
    logActivity('CAROUSEL', 'Active shoe changed', {
      index: activeIndex + 1,
      productId: activeProduct.id,
      name: activeProduct.name,
      mode,
    });
  }, [activeIndex, activeProduct, mode]);

  if (!total || !activeProduct) return null;

  const enterOrbitMode = () => {
    const startAngle = activeIndex * stepAngle;
    targetAngleRef.current = startAngle;
    currentAngleRef.current = startAngle;
    setDisplayAngle(startAngle);
    setMode('orbit');
    logActivity('CAROUSEL', 'Switched to 3D orbit mode', {
      productId: activeProduct.id,
      name: activeProduct.name,
    });
  };

  const selectShoeFromOrbit = (index) => {
    if (wasDraggingRef.current) return;
    const targetProduct = products[index];
    if (targetProduct) {
      logActivity('CAROUSEL', 'Clicked shoe in 3D orbit', {
        productId: targetProduct.id,
        name: targetProduct.name,
      });
      navigate(`/product/${targetProduct.id}`);
    }
  };

  const stepDetail = (dir) => {
    const nextIdx = (activeIndex + dir + total) % total;
    setActiveIndex(nextIdx);
  };

  const stepOrbit = (dir) => {
    const snapped = Math.round(targetAngleRef.current / stepAngle) * stepAngle;
    targetAngleRef.current = snapped + dir * stepAngle;
  };

  const handlePointerDown = (e) => {
    dragStartXRef.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
    dragDeltaRef.current = 0;
    wasDraggingRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (dragStartXRef.current === null || mode !== 'orbit') return;
    const currentX = e.clientX ?? e.touches?.[0]?.clientX ?? null;
    if (currentX === null) return;
    const delta = currentX - dragStartXRef.current;
    dragDeltaRef.current += Math.abs(delta);
    if (dragDeltaRef.current > 18) {
      wasDraggingRef.current = true;
    }
    targetAngleRef.current += delta * 0.42;
    dragStartXRef.current = currentX;
  };

  const handlePointerUp = () => {
    dragStartXRef.current = null;
    setTimeout(() => {
      wasDraggingRef.current = false;
    }, 60);
  };

  const handleAddToBag = () => {
    if (!selectedSize) return;
    addToCart(activeProduct, selectedSize, 1);
    setAddedFeedback(true);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setAddedFeedback(false), 1800);
  };

  const formatNum = (n) => String(n).padStart(2, '0');
  const wishlisted = isWishlisted(activeProduct.id);
  const gallery = activeProduct.thumbnails?.length
    ? activeProduct.thumbnails
    : [activeProduct.mainImage];

  // Diagonal 3D arc geometry matching the video (bottom-left -> center hero -> top-right)
  const isMobile = viewportWidth <= 600;
  const isTablet = viewportWidth <= 960 && !isMobile;
  const spanX = isMobile ? 250 : isTablet ? 360 : 540;
  const spanY = isMobile ? 160 : isTablet ? 210 : 250;
  const spanZ = isMobile ? 220 : isTablet ? 320 : 420;

  return (
    <section
      ref={containerRef}
      className="video-showcase"
      aria-label="3D Sneaker Showcase"
    >
      <div className="container video-showcase-inner">
        {mode === 'detail' ? (
          /* =================================================
             DETAIL MODE (00:01 & 00:11 in reference video)
             ================================================= */
          <div className="detail-mode-grid">
            <div className="detail-left">
              <div
                className="detail-hero-stage"
                onClick={() => {
                  logActivity('CAROUSEL', 'Clicked hero shoe image', {
                    productId: activeProduct.id,
                    name: activeProduct.name,
                  });
                  navigate(`/product/${activeProduct.id}`);
                }}
                title="Click to open full product page · Scroll to browse 3D orbit"
                style={{ cursor: 'pointer' }}
              >
                <div className="detail-hero-shadow" aria-hidden="true" />
                <img
                  key={`${activeProduct.id}-${activeThumb}`}
                  src={activeThumb || activeProduct.mainImage}
                  alt={`${activeProduct.brand} ${activeProduct.name}`}
                  className="detail-hero-img sneaker-cutout"
                />
              </div>

              <div className="detail-bottom-bar">
                <div className="detail-thumbs" role="tablist" aria-label="Angles">
                  {gallery.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      role="tab"
                      aria-selected={(activeThumb || activeProduct.mainImage) === img}
                      className={`detail-thumb-btn ${
                        (activeThumb || activeProduct.mainImage) === img
                          ? 'active'
                          : ''
                      }`}
                      onClick={() => setActiveThumb(img)}
                    >
                      <img
                        src={img}
                        alt={`${activeProduct.name} view ${i + 1}`}
                        className="sneaker-cutout"
                      />
                    </button>
                  ))}
                </div>

                <div className="detail-nav-group">
                  <button
                    type="button"
                    className="circle-arrow-btn"
                    onClick={() => stepDetail(-1)}
                    aria-label="Previous sneaker"
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <div className="detail-counter">
                    <span>{formatNum(activeIndex + 1)}</span>
                    <span className="detail-counter-muted">
                      {' '}
                      / {formatNum(total)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="circle-arrow-btn"
                    onClick={() => stepDetail(1)}
                    aria-label="Next sneaker"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </div>

            <div className="detail-right">
              <div>
                <h1 className="detail-title">{activeProduct.name}</h1>
                <div className="detail-price-row">
                  <span className="detail-price">
                    ${activeProduct.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    className="detail-browse-link"
                    onClick={enterOrbitMode}
                  >
                    Scroll / 3D Orbit
                  </button>
                </div>
              </div>

              <div
                className="detail-size-grid"
                role="radiogroup"
                aria-label="Select size"
              >
                {activeProduct.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`detail-size-pill ${
                        isSelected ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              <div className="detail-actions-row">
                <button
                  type="button"
                  className={`btn btn-primary detail-bag-btn ${
                    selectedSize ? '' : 'unselected'
                  }`}
                  disabled={!selectedSize}
                  onClick={handleAddToBag}
                >
                  {addedFeedback ? (
                    <>
                      <Check size={16} /> Added to bag
                    </>
                  ) : selectedSize ? (
                    'Add to bag'
                  ) : (
                    'Select a size'
                  )}
                </button>

                <button
                  type="button"
                  className={`detail-wish-btn ${wishlisted ? 'active' : ''}`}
                  onClick={() => toggleWishlist(activeProduct)}
                  aria-label={
                    wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                  }
                >
                  <Heart
                    size={18}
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
                    padding: '10px 14px',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                    fontSize: '0.8125rem',
                  }}
                >
                  <span>
                    {activeProduct.name} (EU {selectedSize}) added to bag.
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

              <ProductDetailsAccordion product={activeProduct} />

              <Link
                to={`/product/${activeProduct.id}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                }}
              >
                Open full product page <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          /* =================================================
             ORBIT MODE: Diagonal 3D Scroll Arc (00:05–00:10)
             ================================================= */
          <div
            className="orbit-mode-wrap"
            tabIndex={0}
            role="region"
            aria-label="Diagonal 3D sneaker carousel"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                stepOrbit(1);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                stepOrbit(-1);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                setMode('detail');
              }
            }}
          >
            {/* Top-Left Product Summary (no counter number above name) */}
            <div className="orbit-topleft-info">
              <h1 className="orbit-topleft-name">{activeProduct.name}</h1>
              <span className="orbit-topleft-price">
                ${activeProduct.price.toFixed(2)}
              </span>
              <button
                type="button"
                className="orbit-topleft-link"
                onClick={() => navigate(`/product/${activeProduct.id}`)}
              >
                Shoe details <ArrowRight size={14} />
              </button>
            </div>

            {/* Diagonal 3D Curved Shoe Stream */}
            <div className="orbit-diagonal-track">
              {products.map((product, index) => {
                const thetaDeg = normalizeAngle(
                  index * stepAngle - displayAngle
                );
                const thetaRad = (thetaDeg * Math.PI) / 180;

                // Reversed diagonal path: top-right <-> center hero <-> bottom-left
                const x = -Math.sin(thetaRad) * spanX;
                const y = Math.sin(thetaRad) * spanY + (1 - Math.cos(thetaRad)) * 45;
                const z = (Math.cos(thetaRad) - 1) * spanZ;
                const rotateY = -thetaDeg * 0.25;

                const depth = (Math.cos(thetaRad) + 1) / 2;
                const scale = 0.56 + 0.82 * Math.pow(depth, 1.35);
                const opacity =
                  Math.abs(thetaDeg) > 135
                    ? 0
                    : 0.28 + 0.72 * Math.pow(depth, 1.25);
                const blurPx = (1 - depth) * 1.4;
                const zIndex = Math.round(depth * 100);

                return (
                  <button
                    key={product.id}
                    type="button"
                    className="orbit-shoe-card"
                    style={{
                      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(
                        1
                      )}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(
                        1
                      )}deg) scale(${scale.toFixed(3)})`,
                      opacity: opacity.toFixed(3),
                      filter: `blur(${blurPx.toFixed(2)}px)`,
                      zIndex,
                      pointerEvents:
                        Math.abs(thetaDeg) > 135 ? 'none' : 'auto',
                    }}
                    onClick={() => selectShoeFromOrbit(index)}
                    aria-label={`Select ${product.name}`}
                  >
                    <img
                      src={product.mainImage}
                      alt={product.name}
                      className="sneaker-cutout"
                      draggable={false}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
