/**
 * Centralized currency formatter for SHOESZON.
 * @param {number} amount
 * @returns {string}
 */
export function formatPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Fixed-decimal price formatter (e.g. $245.00).
 * @param {number} amount
 * @returns {string}
 */
export function formatPriceExact(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}
