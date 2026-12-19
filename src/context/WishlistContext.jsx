import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_PRODUCTS } from '../data/products';
import { wishlistService } from '../services/wishlistService';
import { logActivity } from '../utils/activityLogger';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  // Store product IDs as source of truth so product data never goes stale
  const [wishlistIds, setWishlistIds] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    wishlistService
      .getWishlist()
      .then((loaded) => {
        if (active) {
          const ids = Array.isArray(loaded)
            ? loaded.map((entry) =>
                typeof entry === 'string' ? entry : entry?.id
              )
            : [];
          setWishlistIds([...new Set(ids.filter(Boolean))]);
          setIsLoaded(true);
        }
      })
      .catch((err) => {
        logActivity(
          'WISHLIST',
          'Failed to load wishlist',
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
    wishlistService.saveWishlist(wishlistIds).catch((err) => {
      logActivity(
        'WISHLIST',
        'Failed to save wishlist',
        { reason: err.message },
        'error'
      );
    });
  }, [wishlistIds, isLoaded]);

  useEffect(() => {
    const handleLogout = () => {
      setWishlistIds([]);
      wishlistService.clearWishlist().catch((err) => {
        logActivity(
          'WISHLIST',
          'Failed to clear wishlist on logout',
          { reason: err.message },
          'warn'
        );
      });
    };
    window.addEventListener('shoeszon:logout', handleLogout);
    return () => window.removeEventListener('shoeszon:logout', handleLogout);
  }, []);

  const items = useMemo(
    () =>
      wishlistIds
        .map((id) => DEMO_PRODUCTS.find((p) => p.id === id))
        .filter(Boolean),
    [wishlistIds]
  );

  const isWishlisted = (productId) => wishlistIds.includes(productId);

  const toggleWishlist = (product) => {
    if (!product?.id) return;
    const exists = wishlistIds.includes(product.id);
    logActivity(
      'WISHLIST',
      exists ? 'Removed from wishlist' : 'Added to wishlist',
      { productId: product.id, name: product.name }
    );
    setWishlistIds((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );
  };

  const removeFromWishlist = (productId) => {
    logActivity('WISHLIST', 'Removed from wishlist', { productId });
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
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
