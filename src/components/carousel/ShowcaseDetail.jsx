import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPriceExact } from '../../utils/formatPrice';

export default function ShowcaseDetail({
  product,
  activeIndex,
  total,
  selectedSize,
  onSelectSize,
  onPrev,
  onNext,
  onClose,
}) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [activeThumb, setActiveThumb] = useState(product.mainImage);
  const [imgError, setImgError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    setActiveThumb(product.mainImage);
    setImgError(false);
    setAddedFeedback(false);
  }, [product.id, product.mainImage]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const isOutOfStock =
    product.stockCount <= 0 || product.stockStatus === 'Out of Stock';
  const wishlisted = isWishlisted(product.id);
  const gallery =
    product.thumbnails?.length > 0 ? product.thumbnails : [product.mainImage];

  const handleAddToBag = () => {
    if (!selectedSize || isOutOfStock) return;
    addToCart(product, selectedSize, 1);
    setAddedFeedback(true);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setAddedFeedback(false), 1800);
  };

  const formatNum = (n) => String(n).padStart(2, '0');

  return (
    <div className="sc-detail-overlay" role="dialog" aria-label={product.name}>
      {/* Top-Right: Wishlist + Close */}
      <div className="sc-detail-top-actions">
        <button
          type="button"
          className={`sc-detail-wish-btn ${wishlisted ? 'active' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={18}
            strokeWidth={1.75}
            fill={wishlisted ? '#0d0d0d' : 'none'}
          />
        </button>

        <button
          type="button"
          className="sc-detail-close-btn"
          onClick={onClose}
          aria-label="Close product details"
        >
          <span>Close</span>
          <X size={16} />
        </button>
      </div>

      {/* Main Split: Hero Shoe Left-Centre + Info Right */}
      <div className="sc-detail-grid">
        <div className="sc-detail-hero">
          <div className="sc-detail-shadow" aria-hidden="true" />
          {imgError ? (
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {product.name}
            </span>
          ) : (
            <img
              key={`${product.id}-${activeThumb}`}
              src={activeThumb || product.mainImage}
              alt={`${product.brand} ${product.name}`}
              className="sc-detail-hero-img sneaker-cutout"
              onError={() => setImgError(true)}
            />
          )}
        </div>

        <div key={product.id} className="sc-detail-info">
          <h1 className="sc-detail-title">{product.name}</h1>
          <p className="sc-detail-price">{formatPriceExact(product.price)}</p>

          <div className="sc-detail-size-block">
            <div className="sc-detail-size-head">
              <span className="sc-detail-size-label">SHOE SIZE</span>
              <span className="sc-detail-stock">
                {product.stockStatus} ({product.stockCount})
              </span>
            </div>

            <div
              className="sc-detail-size-grid"
              role="radiogroup"
              aria-label="Select shoe size"
            >
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`sc-detail-size-btn ${
                      isSelected ? 'selected' : ''
                    }`}
                    onClick={() => onSelectSize(size)}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className={`sc-detail-bag-btn ${
              addedFeedback ? 'is-added' : ''
            } ${!selectedSize || isOutOfStock ? 'is-disabled' : ''}`}
            disabled={!selectedSize || isOutOfStock}
            onClick={handleAddToBag}
          >
            {isOutOfStock ? (
              'Out of stock'
            ) : addedFeedback ? (
              <>
                <Check size={16} /> Added to bag
              </>
            ) : selectedSize ? (
              'Add to bag'
            ) : (
              'Select a size'
            )}
          </button>

          <Link
            to={`/product/${product.id}`}
            className="sc-detail-full-link"
          >
            View full details →
          </Link>
        </div>
      </div>

      {/* Bottom Bar: Thumbnails (Left) + Prev/Next Counter (Center) */}
      <div className="sc-detail-bottom">
        <div
          className="sc-detail-thumbs"
          role="tablist"
          aria-label="Product gallery"
        >
          {gallery.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              role="tab"
              aria-selected={(activeThumb || product.mainImage) === img}
              className={`sc-detail-thumb-btn ${
                (activeThumb || product.mainImage) === img ? 'active' : ''
              }`}
              onClick={() => {
                setImgError(false);
                setActiveThumb(img);
              }}
              aria-label={`${product.name} view ${i + 1}`}
            >
              <img
                src={img}
                alt={`${product.name} thumbnail ${i + 1}`}
                className="sneaker-cutout"
              />
            </button>
          ))}
        </div>

        <div className="sc-detail-nav">
          <button
            type="button"
            className="sc-round-btn"
            onClick={onPrev}
            aria-label="Previous shoe"
          >
            <ChevronLeft size={17} />
          </button>
          <span className="sc-detail-counter">
            {formatNum(activeIndex + 1)}
            <span className="sc-counter-muted"> / {formatNum(total)}</span>
          </span>
          <button
            type="button"
            className="sc-round-btn"
            onClick={onNext}
            aria-label="Next shoe"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
