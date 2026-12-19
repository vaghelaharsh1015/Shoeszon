import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cartService } from '../services/cartService';
import { DEMO_PRODUCTS } from '../data/products';
import { calculateCartTotals, clampQuantity } from '../utils/cartUtils';
import { logActivity } from '../utils/activityLogger';

const CartContext = createContext(null);

function getMaxStockForProduct(productId, fallbackStock) {
  const found = DEMO_PRODUCTS.find((p) => p.id === productId);
  return found?.stockCount ?? fallbackStock ?? 99;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    cartService
      .getCart()
      .then((loaded) => {
        if (active) {
          setItems(Array.isArray(loaded) ? loaded : []);
          setIsLoaded(true);
        }
      })
      .catch((err) => {
        logActivity(
          'CART',
          'Failed to load cart',
          { reason: err.message },
          'error'
        );
        if (active) setIsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    cartService.saveCart(items).catch((err) => {
      logActivity(
        'CART',
        'Failed to save cart',
        { reason: err.message },
        'error'
      );
    });
  }, [items, isLoaded]);

  useEffect(() => {
    const handleLogout = () => {
      setItems([]);
      cartService.clearCart().catch((err) => {
        logActivity(
          'CART',
          'Failed to clear cart on logout',
          { reason: err.message },
          'warn'
        );
      });
    };
    window.addEventListener('shoeszon:logout', handleLogout);
    return () => window.removeEventListener('shoeszon:logout', handleLogout);
  }, []);

  const addToCart = (product, size, quantity = 1) => {
    if (!product || !size) return;
    const maxStock = getMaxStockForProduct(product.id, product.stockCount);
    if (maxStock <= 0 || product.stockStatus === 'Out of Stock') {
      logActivity(
        'CART',
        'Blocked add to cart (out of stock)',
        { productId: product.id },
        'warn'
      );
      return;
    }

    logActivity('CART', 'Added item to bag', {
      productId: product.id,
      name: product.name,
      size,
      quantity: clampQuantity(quantity, maxStock),
      price: product.price,
    });

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.productId === product.id && entry.size === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const nextQty = clampQuantity(
          updated[existingIndex].quantity + quantity,
          maxStock
        );
        updated[existingIndex] = {
          ...updated[existingIndex],
          stockCount: maxStock,
          quantity: nextQty,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          color: product.color,
          image: product.mainImage,
          stockCount: maxStock,
          size,
          quantity: clampQuantity(quantity, maxStock),
        },
      ];
    });
  };

  const removeFromCart = (productId, size) => {
    logActivity('CART', 'Removed item from bag', { productId, size });
    setItems((prev) =>
      prev.filter(
        (entry) => !(entry.productId === productId && entry.size === size)
      )
    );
  };

  const updateQuantity = (productId, size, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    const maxStock = getMaxStockForProduct(productId);
    const clamped = clampQuantity(quantity, maxStock);
    logActivity('CART', 'Updated item quantity', {
      productId,
      size,
      quantity: clamped,
    });
    setItems((prev) =>
      prev.map((entry) =>
        entry.productId === productId && entry.size === size
          ? { ...entry, quantity: clamped, stockCount: maxStock }
          : entry
      )
    );
  };

  const clearCart = async () => {
    logActivity('CART', 'Cleared shopping bag');
    setItems([]);
    await cartService.clearCart();
  };

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const value = {
    items,
    isLoaded,
    ...totals,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
