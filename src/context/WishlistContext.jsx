import { createContext, useContext, useEffect, useState } from 'react';
import { wishlistService } from '../services/wishlistService';
import { logActivity } from '../utils/activityLogger';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    wishlistService
      .getWishlist()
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
    wishlistService.saveWishlist(items).catch(() => {});
  }, [items, isLoaded]);

  const isWishlisted = (productId) =>
    items.some((item) => item.id === productId);

  const toggleWishlist = (product) => {
    if (!product) return;
    const exists = items.some((item) => item.id === product.id);
    logActivity(
      'WISHLIST',
      exists ? 'Removed from wishlist' : 'Added to wishlist',
      { productId: product.id, name: product.name }
    );
    setItems((prev) => {
      if (prev.some((item) => item.id === product.id)) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const removeFromWishlist = (productId) => {
    logActivity('WISHLIST', 'Removed from wishlist', { productId });
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
