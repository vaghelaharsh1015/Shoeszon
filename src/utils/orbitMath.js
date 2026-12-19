/**
 * Normalizes an angle in degrees into [-180, 180].
 * @param {number} deg
 * @returns {number}
 */
export function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

/**
 * Returns the angular step in degrees for N items around a 360° orbit.
 * @param {number} total
 * @returns {number}
 */
export function computeOrbitStep(total) {
  return total > 0 ? 360 / total : 51.42857;
}

/**
 * Returns true if the user prefers reduced motion.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
