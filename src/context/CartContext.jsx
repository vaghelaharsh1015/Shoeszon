import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cartService } from '../services/cartService';
import { logActivity } from '../utils/activityLogger';

const CartContext = createContext(null);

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
      .catch(() => {
        if (active) setIsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    cartService.saveCart(items).catch(() => {});
  }, [items, isLoaded]);

  const addToCart = (product, size, quantity = 1) => {
    if (!product || !size) return;
    logActivity('CART', 'Added item to bag', {
      productId: product.id,
      name: product.name,
      size,
      quantity,
      price: product.price,
    });
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.productId === product.id && entry.size === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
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
          size,
          quantity,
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
    logActivity('CART', 'Updated item quantity', { productId, size, quantity });
    setItems((prev) =>
      prev.map((entry) =>
        entry.productId === productId && entry.size === size
          ? { ...entry, quantity }
          : entry
      )
    );
  };

  const clearCart = async () => {
    logActivity('CART', 'Cleared shopping bag');
    setItems([]);
    await cartService.clearCart();
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= 250 ? 0 : 18;
    const total = subtotal + shipping;
    return { subtotal, shipping, total, totalCount };
  }, [items]);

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
