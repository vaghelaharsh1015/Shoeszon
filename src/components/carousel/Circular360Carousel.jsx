import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeOrbitStep,
  normalizeAngle,
  prefersReducedMotion,
} from '../../utils/orbitMath';
import { formatPriceExact } from '../../utils/formatPrice';
import { logActivity } from '../../utils/activityLogger';
import ShowcaseDetail from './ShowcaseDetail';
import './Circular360Carousel.css';

const DRAG_THRESHOLD_PX = 6;

/**
 * Shared math function for both the 3D shoes and the curved SVG guide line.
 * Maps continuous slot offset [-3.5, +3.5] onto a diagonal 3D arc:
 * lower-left (offset < 0) -> active upper-center (offset = 0) -> upper-right (offset > 0).
 */
function getArcPoint(offset, width, height, isMobile) {
  const t = offset / 3.2;
  const x = t * (width * (isMobile ? 0.36 : 0.4));
  const y =
    -t * (height * (isMobile ? 0.15 : 0.22)) +
    t * t * (height * 0.055) +
    (isMobile ? height * 0.06 : -height * 0.02);
  const z = -Math.abs(offset) * (width * 0.08);
  return { x, y, z, t };
}

export default function Circular360Carousel({ products = [] }) {
  const total = products.length;
  const stepAngle = computeOrbitStep(total);

  // Single source of truth: float position (displayAngle), settled activeIndex, mode, selectedSize
  const [displayAngle, setDisplayAngle] = useState(0);
  const [mode, setMode] = useState('orbit'); // 'orbit' | 'detail'
  const [selectedSize, setSelectedSize] = useState(null);
  const [stageSize, setStageSize] = useState({ width: 1280, height: 700 });
  const [velocityBlur, setVelocityBlur] = useState(0);
  const [imgErrors, setImgErrors] = useState({});

  const stageRef = useRef(null);
  const scrubberRef = useRef(null);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const rafIdRef = useRef(null);
  const snapTimerRef = useRef(null);
  const lastSettledIdxRef = useRef(0);

  // Stage pointer drag refs
  const stagePointerIdRef = useRef(null);
  const stageStartXRef = useRef(0);
  const stageTotalDragRef = useRef(0);
  const stageWasDraggingRef = useRef(false);

  // Scrubber pointer drag refs
  const scrubPointerIdRef = useRef(null);

  const activeIndex = total
    ? ((Math.round(displayAngle / stepAngle) % total) + total) % total
    : 0;
  const activeProduct = products[activeIndex];

  // Measure real stage dimensions via ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Motion loop: runs rAF only while moving, stops & logs once settled
  const startMotion = useCallback(() => {
    if (!total) return;

    if (prefersReducedMotion()) {
      currentAngleRef.current = targetAngleRef.current;
      setDisplayAngle(currentAngleRef.current);
      setVelocityBlur(0);
      const settledIdx =
        ((Math.round(currentAngleRef.current / stepAngle) % total) + total) %
        total;
      if (settledIdx !== lastSettledIdxRef.current && products[settledIdx]) {
        lastSettledIdxRef.current = settledIdx;
        setSelectedSize(null);
        logActivity('CAROUSEL', 'Active shoe changed', {
          index: settledIdx + 1,
          productId: products[settledIdx].id,
          name: products[settledIdx].name,
        });
      }
      return;
    }

    if (rafIdRef.current !== null) return;

    const tick = () => {
      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) <= 0.05) {
        currentAngleRef.current = targetAngleRef.current;
        setDisplayAngle(currentAngleRef.current);
        setVelocityBlur(0);
        rafIdRef.current = null;

        const settledIdx =
          ((Math.round(currentAngleRef.current / stepAngle) % total) + total) %
          total;
        if (settledIdx !== lastSettledIdxRef.current && products[settledIdx]) {
          lastSettledIdxRef.current = settledIdx;
          // Reset selectedSize ONLY when settled product changes
          setSelectedSize(null);
          logActivity('CAROUSEL', 'Active shoe changed', {
            index: settledIdx + 1,
            productId: products[settledIdx].id,
            name: products[settledIdx].name,
          });
        }
        return;
      }

      currentAngleRef.current += diff * 0.14;
      setDisplayAngle(currentAngleRef.current);
      setVelocityBlur(Math.min(2, Math.abs(diff) * 0.025));
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [products, stepAngle, total]);

  const scheduleSnap = useCallback(
    (delayMs = 140) => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
      snapTimerRef.current = setTimeout(() => {
        targetAngleRef.current =
          Math.round(targetAngleRef.current / stepAngle) * stepAngle;
        startMotion();
      }, delayMs);
    },
    [startMotion, stepAngle]
  );

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };
  }, []);

  // Mouse wheel over the stage in orbit mode (preventDefault only when consumed)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !total) return;

    const handleWheel = (e) => {
      if (mode !== 'orbit') return;
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 1) return;
      e.preventDefault();
      targetAngleRef.current += delta * 0.28;
      startMotion();
      scheduleSnap(140);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [mode, scheduleSnap, startMotion, total]);

  const stepBy = useCallback(
    (dir) => {
      const snapped =
        Math.round(targetAngleRef.current / stepAngle) * stepAngle;
      targetAngleRef.current = snapped + dir * stepAngle;
      startMotion();
    },
    [startMotion, stepAngle]
  );

  // Global Escape / Arrow keys in detail mode
  useEffect(() => {
    if (mode !== 'detail') return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMode('orbit');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, stepBy]);

  const isMobile = stageSize.width < 768;

  // Build SVG guide path from the exact same getArcPoint function
  const guidePathD = useMemo(() => {
    const cx = stageSize.width / 2;
    const cy = stageSize.height / 2;
    const points = [];
    for (let s = -3.3; s <= 3.31; s += 0.15) {
      const pt = getArcPoint(s, stageSize.width, stageSize.height, isMobile);
      points.push(`${(cx + pt.x).toFixed(1)},${(cy + pt.y).toFixed(1)}`);
    }
    return `M ${points.join(' L ')}`;
  }, [isMobile, stageSize.height, stageSize.width]);

  if (!total || !activeProduct) return null;

  const rotateToIndex = (index) => {
    const currentMod = ((currentAngleRef.current % 360) + 360) % 360;
    const targetMod = (index * stepAngle) % 360;
    const shortestDelta = normalizeAngle(targetMod - currentMod);
    targetAngleRef.current = currentAngleRef.current + shortestDelta;
    startMotion();
  };

  const handleShoeClick = (index) => {
    if (stageWasDraggingRef.current) return;
    if (index === activeIndex) {
      setMode('detail');
    } else {
      rotateToIndex(index);
    }
  };

  // Unified Pointer Events on Orbit Stage
  const handleStagePointerDown = (e) => {
    if (mode !== 'orbit') return;
    if (e.button !== undefined && e.button !== 0) return;
    stagePointerIdRef.current = e.pointerId;
    stageStartXRef.current = e.clientX;
    stageTotalDragRef.current = 0;
    stageWasDraggingRef.current = false;
  };

  const handleStagePointerMove = (e) => {
    if (stagePointerIdRef.current !== e.pointerId) return;
    const delta = e.clientX - stageStartXRef.current;
    stageTotalDragRef.current += Math.abs(delta);
    if (stageTotalDragRef.current > DRAG_THRESHOLD_PX) {
      stageWasDraggingRef.current = true;
      if (
        stageRef.current &&
        !stageRef.current.hasPointerCapture(e.pointerId)
      ) {
        stageRef.current.setPointerCapture(e.pointerId);
      }
    }
    if (stageWasDraggingRef.current) {
      targetAngleRef.current -= delta * 0.36;
      startMotion();
    }
    stageStartXRef.current = e.clientX;
  };

  const handleStagePointerEnd = (e) => {
    if (stagePointerIdRef.current !== e.pointerId) return;
    if (stageRef.current?.hasPointerCapture(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    stagePointerIdRef.current = null;
    if (stageWasDraggingRef.current) {
      scheduleSnap(60);
    }
    setTimeout(() => {
      stageWasDraggingRef.current = false;
    }, 40);
  };

  // Unified Pointer Events on Bottom Scrubber Ruler
  const updateFromScrubberClientX = (clientX) => {
    const track = scrubberRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    targetAngleRef.current = ratio * (total - 1) * stepAngle;
    startMotion();
  };

  const handleScrubberPointerDown = (e) => {
    e.stopPropagation();
    scrubPointerIdRef.current = e.pointerId;
    scrubberRef.current?.setPointerCapture(e.pointerId);
    updateFromScrubberClientX(e.clientX);
  };

  const handleScrubberPointerMove = (e) => {
    if (scrubPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromScrubberClientX(e.clientX);
  };

  const handleScrubberPointerEnd = (e) => {
    if (scrubPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (scrubberRef.current?.hasPointerCapture(e.pointerId)) {
      scrubberRef.current.releasePointerCapture(e.pointerId);
    }
    scrubPointerIdRef.current = null;
    scheduleSnap(60);
  };

  const handleStageKeyDown = (e) => {
    if (mode !== 'orbit') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepBy(-1);
    } else if (
      (e.key === 'Enter' || e.key === ' ') &&
      e.target === stageRef.current
    ) {
      e.preventDefault();
      setMode('detail');
    }
  };

  const formatNum = (n) => String(n).padStart(2, '0');
  const scrubberProgress =
    total > 1
      ? (((displayAngle / stepAngle) % total) + total) % total / (total - 1)
      : 0;

  return (
    <section
      ref={stageRef}
      className="sc-stage-shell"
      aria-label="SHOESZON 3D Sneaker Showcase"
    >
      {/* MODE 1: ORBIT */}
      <div
        className={`sc-orbit-layer ${mode === 'detail' ? 'is-hidden' : ''}`}
        tabIndex={mode === 'orbit' ? 0 : -1}
        role="region"
        aria-roledescription="3D circular carousel"
        aria-label="Sneaker orbit showcase. Use arrow keys or scroll to rotate."
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerEnd}
        onPointerCancel={handleStagePointerEnd}
        onKeyDown={handleStageKeyDown}
      >
        {/* Top-Left: Counter, Large Heading, Price, View details link */}
        <div key={activeProduct.id} className="sc-orbit-topleft">
          <span className="sc-orbit-counter">
            {formatNum(activeIndex + 1)} / {formatNum(total)}
          </span>
          <h1 className="sc-orbit-heading">{activeProduct.name}</h1>
          <span className="sc-orbit-price">
            {formatPriceExact(activeProduct.price)}
          </span>
          <button
            type="button"
            className="sc-orbit-details-link"
            onClick={(e) => {
              e.stopPropagation();
              setMode('detail');
            }}
          >
            View details →
          </button>
        </div>

        {/* Faint Curved Guide Line matching exact shoe positions */}
        <svg className="sc-orbit-guide-svg" aria-hidden="true">
          <path d={guidePathD} className="sc-orbit-guide-path" />
        </svg>

        {/* 7 Shoes on Continuous Diagonal 3D Path */}
        <div className="sc-orbit-track">
          {products.map((product, index) => {
            const thetaDeg = normalizeAngle(index * stepAngle - displayAngle);
            const offset = thetaDeg / stepAngle; // [-3.5, +3.5]
            const { x, y, z, t } = getArcPoint(
              offset,
              stageSize.width,
              stageSize.height,
              isMobile
            );

            const dist = Math.abs(offset);
            const scale = Math.max(0.36, 1 - dist * 0.175);
            const opacity = Math.max(0.34, 1 - dist * 0.19);
            const zIndex = Math.round(100 - dist * 20);
            const rotateY = t * 18;
            const rotateZ = t * -5;
            const blurPx =
              prefersReducedMotion() || velocityBlur === 0 ? 0 : velocityBlur;

            return (
              <button
                key={product.id}
                type="button"
                className="sc-orbit-shoe"
                style={{
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(
                    1
                  )}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(
                    1
                  )}deg) rotateZ(${rotateZ.toFixed(1)}deg) scale(${scale.toFixed(
                    3
                  )})`,
                  opacity: opacity.toFixed(3),
                  filter: blurPx > 0 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                  zIndex,
                }}
                onClick={() => handleShoeClick(index)}
                aria-label={
                  index === activeIndex
                    ? `Open details for ${product.name}`
                    : `Rotate to ${product.name}`
                }
              >
                <div className="sc-orbit-shadow" aria-hidden="true" />
                {imgErrors[product.id] ? (
                  <span
                    style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                  >
                    {product.name}
                  </span>
                ) : (
                  <img
                    src={product.mainImage}
                    alt={product.name}
                    className="sc-orbit-shoe-img sneaker-cutout"
                    draggable={false}
                    onError={() =>
                      setImgErrors((prev) => ({ ...prev, [product.id]: true }))
                    }
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom-Center: Horizontal Ruler / Dial Scrubber */}
        <div className="sc-scrubber-wrap">
          <div className="sc-scrubber-row">
            <span className="sc-scrubber-edge">01</span>
            <div
              ref={scrubberRef}
              className="sc-scrubber-track"
              role="slider"
              tabIndex={0}
              aria-label="Drag the wheel to rotate sneakers"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={activeIndex + 1}
              onPointerDown={handleScrubberPointerDown}
              onPointerMove={handleScrubberPointerMove}
              onPointerUp={handleScrubberPointerEnd}
              onPointerCancel={handleScrubberPointerEnd}
            >
              {Array.from({ length: 19 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`sc-scrubber-tick ${
                    idx % 3 === 0 ? 'is-major' : ''
                  }`}
                />
              ))}
              <span
                className="sc-scrubber-handle"
                style={{
                  left: `${Math.min(100, Math.max(0, scrubberProgress * 100))}%`,
                }}
              />
            </div>
            <span className="sc-scrubber-edge">{formatNum(total)}</span>
          </div>
          <span className="sc-scrubber-caption">DRAG THE WHEEL</span>
        </div>

        {/* Bottom-Right: Faint Size Grid for Active Shoe */}
        <div
          className="sc-orbit-size-panel"
          role="radiogroup"
          aria-label="Quick size selection"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {activeProduct.sizes.map((size) => {
            const isSelected = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`sc-orbit-size-btn ${isSelected ? 'selected' : ''}`}
                onClick={() =>
                  setSelectedSize((prev) => (prev === size ? null : size))
                }
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 2: DETAIL OVERLAY */}
      {mode === 'detail' && (
        <ShowcaseDetail
          product={activeProduct}
          activeIndex={activeIndex}
          total={total}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          onPrev={() => stepBy(-1)}
          onNext={() => stepBy(1)}
          onClose={() => setMode('orbit')}
        />
      )}
    </section>
  );
}
