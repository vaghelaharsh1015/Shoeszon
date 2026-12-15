import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import './VerticalMiniCarousel.css';

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

export default function VerticalMiniCarousel({
  products = [],
  activeProductId,
  onSelectProduct,
}) {
  const total = products.length;
  const stepAngle = total > 0 ? 360 / total : 51.42857;
  const activeIdx = Math.max(
    0,
    products.findIndex((p) => p.id === activeProductId)
  );

  const [displayAngle, setDisplayAngle] = useState(activeIdx * stepAngle);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  const stageRef = useRef(null);
  const targetAngleRef = useRef(activeIdx * stepAngle);
  const currentAngleRef = useRef(activeIdx * stepAngle);
  const dragStartRef = useRef(null);
  const dragDeltaRef = useRef(0);
  const wasDraggingRef = useRef(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Synchronize mini carousel angle whenever the route's active product changes
  useEffect(() => {
    if (!total) return;
    targetAngleRef.current = activeIdx * stepAngle;
  }, [activeIdx, stepAngle, total]);

  useEffect(() => {
    if (!total) return;
    let frameId;

    const tick = () => {
      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) > 0.01) {
        currentAngleRef.current += diff * 0.14;
        setDisplayAngle(currentAngleRef.current);
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [total]);

  // Mouse wheel vertical rotation
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !total) return;

    const onWheel = (e) => {
      e.preventDefault();
      targetAngleRef.current += e.deltaY * 0.3;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [total]);

  if (!total) return null;

  const stepBy = (dir) => {
    const snapped = Math.round(targetAngleRef.current / stepAngle) * stepAngle;
    targetAngleRef.current = snapped + dir * stepAngle;
  };

  const handlePointerDown = (e) => {
    const coord = isMobile
      ? e.clientX ?? e.touches?.[0]?.clientX
      : e.clientY ?? e.touches?.[0]?.clientY;
    dragStartRef.current = coord ?? null;
    dragDeltaRef.current = 0;
    wasDraggingRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (dragStartRef.current === null) return;
    const coord = isMobile
      ? e.clientX ?? e.touches?.[0]?.clientX
      : e.clientY ?? e.touches?.[0]?.clientY;
    if (coord === undefined || coord === null) return;
    const delta = coord - dragStartRef.current;
    dragDeltaRef.current += Math.abs(delta);
    if (dragDeltaRef.current > 6) {
      wasDraggingRef.current = true;
    }
    targetAngleRef.current -= delta * 0.65;
    dragStartRef.current = coord;
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    setTimeout(() => {
      wasDraggingRef.current = false;
    }, 60);
  };

  const radiusMain = isMobile ? 115 : 138;
  const radiusDepth = 85;

  return (
    <aside
      className="mini-v-carousel"
      aria-label="Vertical mini 3D shoe carousel"
    >
      <button
        type="button"
        className="mini-v-nav-btn"
        onClick={() => stepBy(-1)}
        aria-label="Scroll mini carousel up"
      >
        <ChevronUp size={15} />
      </button>

      <div
        ref={stageRef}
        className="mini-v-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        {products.map((shoe, idx) => {
          const thetaDeg = normalizeAngle(idx * stepAngle - displayAngle);
          const thetaRad = (thetaDeg * Math.PI) / 180;

          const offsetMain = Math.sin(thetaRad) * radiusMain;
          const z = Math.cos(thetaRad) * radiusDepth - radiusDepth;
          const depthFactor = (Math.cos(thetaRad) + 1) / 2;
          const scale = 0.62 + 0.4 * Math.pow(depthFactor, 1.1);
          const opacity = 0.22 + 0.78 * Math.pow(depthFactor, 1.35);
          const zIndex = Math.round(depthFactor * 100);
          const isActive = shoe.id === activeProductId;

          const transform = isMobile
            ? `translate3d(${offsetMain.toFixed(1)}px, 0px, ${z.toFixed(
                1
              )}px) rotateY(${(thetaDeg * 0.45).toFixed(
                1
              )}deg) scale(${scale.toFixed(3)})`
            : `translate3d(0px, ${offsetMain.toFixed(1)}px, ${z.toFixed(
                1
              )}px) rotateX(${(-thetaDeg * 0.45).toFixed(
                1
              )}deg) scale(${scale.toFixed(3)})`;

          return (
            <button
              key={shoe.id}
              type="button"
              className={`mini-v-node ${isActive ? 'is-active' : ''}`}
              style={{
                transform,
                opacity: opacity.toFixed(3),
                zIndex,
              }}
              onClick={() => {
                if (wasDraggingRef.current) return;
                onSelectProduct(shoe);
              }}
              aria-label={`View ${shoe.name}`}
              title={`${shoe.name} — $${shoe.price}`}
            >
              <img
                src={shoe.mainImage}
                alt={shoe.name}
                className="sneaker-cutout"
                draggable={false}
              />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="mini-v-nav-btn"
        onClick={() => stepBy(1)}
        aria-label="Scroll mini carousel down"
      >
        <ChevronDown size={15} />
      </button>
    </aside>
  );
}
