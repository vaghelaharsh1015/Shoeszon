export const FREE_SHIPPING_THRESHOLD = 250;
export const STANDARD_SHIPPING_FEE = 18;

/**
 * Clamps item quantity between 1 and available stockCount.
 * @param {number} quantity
 * @param {number} stockCount
 * @returns {number}
 */
export function clampQuantity(quantity, stockCount = 99) {
  const maxStock = Math.max(1, Number(stockCount) || 1);
  const parsed = Math.floor(Number(quantity) || 1);
  return Math.min(Math.max(1, parsed), maxStock);
}

/**
 * Calculates cart subtotal, shipping, total, and item count.
 * @param {Array<{price: number, quantity: number}>} items
 */
export function calculateCartTotals(items = []) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );
  const totalCount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;
  return { subtotal, shipping, total, totalCount };
}
