import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  computeOrbitStep,
  normalizeAngle,
  prefersReducedMotion,
} from '../../utils/orbitMath';
import './VerticalMiniCarousel.css';

const DRAG_THRESHOLD_PX = 10;

export default function VerticalMiniCarousel({
  products = [],
  activeProductId,
  onSelectProduct,
}) {
  const total = products.length;
  const stepAngle = computeOrbitStep(total);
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
  const rafIdRef = useRef(null);

  const pointerIdRef = useRef(null);
  const dragStartRef = useRef(0);
  const dragTotalDeltaRef = useRef(0);
  const wasDraggingRef = useRef(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const startMotion = useCallback(() => {
    if (!total) return;

    if (prefersReducedMotion()) {
      currentAngleRef.current = targetAngleRef.current;
      setDisplayAngle(currentAngleRef.current);
      return;
    }

    if (rafIdRef.current !== null) return;

    const tick = () => {
      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) <= 0.04) {
        currentAngleRef.current = targetAngleRef.current;
        setDisplayAngle(currentAngleRef.current);
        rafIdRef.current = null;
        return;
      }
      currentAngleRef.current += diff * 0.16;
      setDisplayAngle(currentAngleRef.current);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [total]);

  // Synchronize mini carousel when activeProductId changes
  useEffect(() => {
    if (!total) return;
    targetAngleRef.current = activeIdx * stepAngle;
    startMotion();
  }, [activeIdx, stepAngle, total, startMotion]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // Mouse wheel vertical rotation
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !total) return;

    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      targetAngleRef.current += e.deltaY * 0.3;
      startMotion();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [startMotion, total]);

  if (!total) return null;

  const stepBy = (dir) => {
    const snapped = Math.round(targetAngleRef.current / stepAngle) * stepAngle;
    targetAngleRef.current = snapped + dir * stepAngle;
    startMotion();
  };

  // Single unified Pointer Events implementation for mouse & touch
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    pointerIdRef.current = e.pointerId;
    dragStartRef.current = isMobile ? e.clientX : e.clientY;
    dragTotalDeltaRef.current = 0;
    wasDraggingRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    const coord = isMobile ? e.clientX : e.clientY;
    const delta = coord - dragStartRef.current;
    dragTotalDeltaRef.current += Math.abs(delta);
    if (dragTotalDeltaRef.current > DRAG_THRESHOLD_PX) {
      wasDraggingRef.current = true;
      if (
        stageRef.current &&
        !stageRef.current.hasPointerCapture(e.pointerId)
      ) {
        stageRef.current.setPointerCapture(e.pointerId);
      }
    }
    if (wasDraggingRef.current) {
      targetAngleRef.current -= delta * 0.65;
      startMotion();
    }
    dragStartRef.current = coord;
  };

  const handlePointerEnd = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    if (stageRef.current?.hasPointerCapture(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    pointerIdRef.current = null;
    setTimeout(() => {
      wasDraggingRef.current = false;
    }, 40);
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
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        {products.map((shoe, idx) => {
          const thetaDeg = normalizeAngle(idx * stepAngle - displayAngle);
          const thetaRad = (thetaDeg * Math.PI) / 180;

          const offsetMain = Math.sin(thetaRad) * radiusMain;
          const z = Math.cos(thetaRad) * radiusDepth - radiusDepth;
          const depthFactor = (Math.cos(thetaRad) + 1) / 2;
          const scale = 0.62 + 0.4 * Math.pow(depthFactor, 1.1);
          const opacity = 0.25 + 0.75 * Math.pow(depthFactor, 1.3);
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
                onSelectProduct?.(shoe);
              }}
              aria-label={`View ${shoe.name}`}
              title={shoe.name}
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
