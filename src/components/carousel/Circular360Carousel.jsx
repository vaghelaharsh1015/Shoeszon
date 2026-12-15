import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Circular360Carousel.css';

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

export default function Circular360Carousel({ products = [] }) {
  const navigate = useNavigate();
  const total = products.length;
  const stepAngle = total > 0 ? 360 / total : 51.42857;

  const [displayAngle, setDisplayAngle] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const stageRef = useRef(null);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const dragStartXRef = useRef(null);
  const dragDeltaRef = useRef(0);
  const wasDraggingRef = useRef(false);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const pauseTemporarily = (ms = 1800) => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, ms);
  };

  // Smooth 60fps orbital interpolation + subtle auto-rotation
  useEffect(() => {
    if (!total) return;
    let frameId;

    const tick = () => {
      if (!pausedRef.current) {
        targetAngleRef.current += 0.08;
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

  // Mouse wheel rotates the 360° circular orbit
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || !total) return;

    const handleWheel = (e) => {
      e.preventDefault();
      pauseTemporarily(2000);
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetAngleRef.current += delta * 0.28;
    };

    stageEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', handleWheel);
  }, [total]);

  if (!total) return null;

  const activeIndex =
    ((Math.round(displayAngle / stepAngle) % total) + total) % total;
  const activeProduct = products[activeIndex];

  const stepBy = (dir) => {
    pauseTemporarily(2200);
    const snapped = Math.round(targetAngleRef.current / stepAngle) * stepAngle;
    targetAngleRef.current = snapped + dir * stepAngle;
  };

  const handlePointerDown = (e) => {
    pausedRef.current = true;
    dragStartXRef.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
    dragDeltaRef.current = 0;
    wasDraggingRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (dragStartXRef.current === null) return;
    const currentX = e.clientX ?? e.touches?.[0]?.clientX ?? null;
    if (currentX === null) return;
    const delta = currentX - dragStartXRef.current;
    dragDeltaRef.current += Math.abs(delta);
    if (dragDeltaRef.current > 6) {
      wasDraggingRef.current = true;
    }
    targetAngleRef.current -= delta * 0.38;
    dragStartXRef.current = currentX;
  };

  const handlePointerUp = () => {
    dragStartXRef.current = null;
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
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleShoeClick(activeProduct);
    }
  };

  const isMobile = viewportWidth <= 600;
  const isTablet = viewportWidth <= 900 && !isMobile;
  const radiusX = isMobile ? 145 : isTablet ? 250 : 390;
  const radiusZ = isMobile ? 130 : isTablet ? 210 : 280;
  const elevationY = isMobile ? -32 : isTablet ? -46 : -64;

  const formatNum = (n) => String(n).padStart(2, '0');

  return (
    <section
      className="orbit360-section"
      aria-label="360-Degree Circular Sneaker Showcase"
    >
      <div className="container">
        <div
          ref={stageRef}
          className="orbit360-stage"
          tabIndex={0}
          role="region"
          aria-roledescription="360 degree circular carousel"
          aria-label="360-degree sneaker orbit"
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
          <div className="orbit360-floor-ring" aria-hidden="true" />
          <div className="orbit360-floor-ring-inner" aria-hidden="true" />

          <div className="orbit360-track">
            {products.map((product, index) => {
              const thetaDeg = normalizeAngle(index * stepAngle - displayAngle);
              const thetaRad = (thetaDeg * Math.PI) / 180;

              // Full 360° circular orbit around the vertical Y axis
              const x = Math.sin(thetaRad) * radiusX;
              const z = Math.cos(thetaRad) * radiusZ - radiusZ;
              const y = ((1 - Math.cos(thetaRad)) / 2) * elevationY + 18;
              const rotateY = thetaDeg * 0.52;

              const depthFactor = (Math.cos(thetaRad) + 1) / 2;
              const scale = 0.48 + 0.6 * Math.pow(depthFactor, 1.15);
              const opacity = 0.28 + 0.72 * Math.pow(depthFactor, 1.25);
              const blurPx = (1 - depthFactor) * 1.7;
              const zIndex = Math.round(depthFactor * 100);

              const isFront = index === activeIndex;
              const isSelected = selectedId === product.id;

              return (
                <button
                  key={product.id}
                  type="button"
                  className={`orbit360-item ${isFront ? 'is-active' : ''} ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  style={{
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(
                      1
                    )}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(
                      1
                    )}deg) scale(${scale.toFixed(3)})`,
                    opacity: opacity.toFixed(3),
                    filter: `blur(${blurPx.toFixed(2)}px)`,
                    zIndex,
                  }}
                  onClick={() => handleShoeClick(product)}
                  aria-label={`Select ${product.name}`}
                >
                  <div className="orbit360-shadow" aria-hidden="true" />
                  <img
                    src={product.mainImage}
                    alt={product.name}
                    className="orbit360-img sneaker-cutout"
                    draggable={false}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Showcase Footer: Only Active Shoe Name + Minimal Controls */}
        <div className="orbit360-footer">
          <h1 className="orbit360-active-name">{activeProduct.name}</h1>

          <div className="orbit360-controls">
            <button
              type="button"
              className="orbit360-arrow-btn"
              onClick={() => stepBy(-1)}
              aria-label="Previous sneaker"
            >
              <ChevronLeft size={19} strokeWidth={1.75} />
            </button>

            <div className="orbit360-counter">
              <span>{formatNum(activeIndex + 1)}</span>
              <span className="orbit360-counter-muted">
                {' '}
                / {formatNum(total)}
              </span>
            </div>

            <button
              type="button"
              className="orbit360-arrow-btn"
              onClick={() => stepBy(1)}
              aria-label="Next sneaker"
            >
              <ChevronRight size={19} strokeWidth={1.75} />
            </button>
          </div>

          <span className="orbit360-hint">
            Scroll or drag to rotate · Click any shoe for details
          </span>
        </div>
      </div>
    </section>
  );
}
