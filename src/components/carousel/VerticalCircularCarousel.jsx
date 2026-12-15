import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, ChevronUp, Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import './VerticalCircularCarousel.css';

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

export default function VerticalCircularCarousel({ products = [] }) {
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const total = products.length;
  const stepAngle = total > 0 ? 360 / total : 51.42857;

  const [displayAngle, setDisplayAngle] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  const stageRef = useRef(null);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const dragStartYRef = useRef(null);
  const dragDeltaRef = useRef(0);
  const wasDraggingRef = useRef(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const pauseTemporarily = (delayMs = 1800) => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, delayMs);
  };

  // Animation loop: smooth interpolation + subtle auto-rotation
  useEffect(() => {
    if (!total) return;
    let frameId;

    const tick = () => {
      if (!pausedRef.current) {
        targetAngleRef.current += 0.065;
      }

      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) > 0.008) {
        currentAngleRef.current += diff * 0.11;
        setDisplayAngle(currentAngleRef.current);
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [total]);

  // Native non-passive wheel listener so vertical mouse-wheel rotates the 3D orbit cleanly
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || !total) return;

    const handleWheel = (e) => {
      e.preventDefault();
      pauseTemporarily(2000);
      targetAngleRef.current += e.deltaY * 0.28;
    };

    stageEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', handleWheel);
  }, [total]);

  if (!total) return null;

  // Determine which product is currently front-facing
  const normalizedIndex =
    ((Math.round(displayAngle / stepAngle) % total) + total) % total;
  const frontProduct = products[normalizedIndex];

  const stepBy = (dir) => {
    pauseTemporarily(2200);
    const snapped = Math.round(targetAngleRef.current / stepAngle) * stepAngle;
    targetAngleRef.current = snapped + dir * stepAngle;
  };

  const handlePointerDown = (e) => {
    pausedRef.current = true;
    dragStartYRef.current = e.clientY ?? e.touches?.[0]?.clientY ?? null;
    dragDeltaRef.current = 0;
    wasDraggingRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (dragStartYRef.current === null) return;
    const currentY = e.clientY ?? e.touches?.[0]?.clientY ?? null;
    if (currentY === null) return;
    const delta = currentY - dragStartYRef.current;
    dragDeltaRef.current += Math.abs(delta);
    if (dragDeltaRef.current > 6) {
      wasDraggingRef.current = true;
    }
    targetAngleRef.current -= delta * 0.45;
    dragStartYRef.current = currentY;
  };

  const handlePointerUp = () => {
    dragStartYRef.current = null;
    pauseTemporarily(1800);
    setTimeout(() => {
      wasDraggingRef.current = false;
    }, 60);
  };

  const handleShoeClick = (product) => {
    if (wasDraggingRef.current) return;
    setSelectedId(product.id);
    navigate(`/product/${product.id}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleShoeClick(frontProduct);
    }
  };

  const radiusY = isMobile ? 140 : 195;
  const radiusZ = isMobile ? 165 : 225;
  const formatNum = (n) => String(n).padStart(2, '0');
  const wishlisted = isWishlisted(frontProduct.id);

  return (
    <section
      className="v-showcase-section"
      aria-label="3D Vertical Circular Sneaker Showcase"
    >
      <div className="container">
        <div className="v-showcase-grid">
          {/* Left: Genuine 3D Vertical Circular Orbit */}
          <div
            ref={stageRef}
            className="v-carousel-stage"
            tabIndex={0}
            role="region"
            aria-roledescription="3D vertical circular carousel"
            aria-label="Rotate sneakers vertically and click any shoe to open its product page"
            onMouseEnter={() => {
              pausedRef.current = true;
            }}
            onMouseLeave={() => {
              handlePointerUp();
              pausedRef.current = false;
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            onKeyDown={handleKeyDown}
          >
            <div className="v-stage-top">
              <div className="v-counter">
                <span>{formatNum(normalizedIndex + 1)}</span>
                <span className="v-counter-muted"> / {formatNum(total)}</span>
              </div>
              <span className="v-scroll-hint">Scroll or Drag Vertically</span>
            </div>

            <div className="v-orbit-ring" aria-hidden="true" />
            <div className="v-orbit-ring-inner" aria-hidden="true" />

            <div className="v-orbit-track">
              {products.map((product, index) => {
                const thetaDeg = normalizeAngle(
                  index * stepAngle - displayAngle
                );
                const thetaRad = (thetaDeg * Math.PI) / 180;

                const y = Math.sin(thetaRad) * radiusY;
                const z = Math.cos(thetaRad) * radiusZ - radiusZ;
                const rotateX = -thetaDeg * 0.42;
                const rotateY = Math.sin(thetaRad) * 14;

                const depthFactor = (Math.cos(thetaRad) + 1) / 2;
                const scale = 0.5 + 0.54 * Math.pow(depthFactor, 1.15);
                const opacity = 0.16 + 0.84 * Math.pow(depthFactor, 1.45);
                const blurPx = (1 - depthFactor) * 2.4;
                const zIndex = Math.round(depthFactor * 100);

                const isFront = index === normalizedIndex;
                const isSelected = selectedId === product.id;

                return (
                  <button
                    key={product.id}
                    type="button"
                    className={`v-shoe-node ${isFront ? 'is-front' : ''} ${
                      isSelected ? 'is-selected' : ''
                    }`}
                    style={{
                      transform: `translate3d(0px, ${y.toFixed(1)}px, ${z.toFixed(
                        1
                      )}px) rotateX(${rotateX.toFixed(
                        1
                      )}deg) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(
                        3
                      )})`,
                      opacity: opacity.toFixed(3),
                      filter: `blur(${blurPx.toFixed(2)}px)`,
                      zIndex,
                    }}
                    onClick={() => handleShoeClick(product)}
                    aria-label={`Open ${product.name} product page ($${product.price})`}
                  >
                    <img
                      src={product.mainImage}
                      alt={`${product.brand} ${product.name}`}
                      className="v-shoe-img sneaker-cutout"
                      draggable={false}
                    />
                    <span className="v-shoe-label-pill">
                      {product.name} · ${product.price}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="v-stage-controls">
              <button
                type="button"
                className="v-arrow-btn"
                onClick={() => stepBy(-1)}
                aria-label="Rotate to previous sneaker"
              >
                <ChevronUp size={19} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                className="v-arrow-btn"
                onClick={() => stepBy(1)}
                aria-label="Rotate to next sneaker"
              >
                <ChevronDown size={19} strokeWidth={1.75} />
              </button>
            </div>

            <span className="v-stage-bottom-hint">
              Click any silhouette to open its product page
            </span>
          </div>

          {/* Right: Synchronized Front-Facing Product Summary */}
          <div className="v-info-panel">
            <div>
              <div className="v-info-meta">
                <span>{frontProduct.brand}</span>
                <span>{frontProduct.stockStatus}</span>
              </div>

              <h1 className="v-info-title">{frontProduct.name}</h1>

              <div className="v-info-price-row">
                <span className="v-info-price">${frontProduct.price}</span>
                <span className="v-info-color">{frontProduct.color}</span>
              </div>
            </div>

            <p className="v-info-desc">{frontProduct.description}</p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Available Sizes:</span>
              {frontProduct.sizes.map((size) => (
                <span
                  key={size}
                  style={{
                    padding: '2px 8px',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  EU {size}
                </span>
              ))}
            </div>

            <div className="v-info-actions">
              <button
                type="button"
                className="btn btn-primary v-inspect-btn"
                onClick={() => handleShoeClick(frontProduct)}
              >
                Inspect & Select Size <ArrowUpRight size={17} />
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(frontProduct)}
                aria-label={
                  wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                }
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
                  strokeWidth={1.75}
                  fill={wishlisted ? '#0d0d0d' : 'none'}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
