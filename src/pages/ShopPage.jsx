import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/common/ProductCard';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { logActivity } from '../utils/activityLogger';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [brand, setBrand] = useState('All');
  const [sort, setSort] = useState('featured');

  const { categories, brands } = useMemo(
    () => productService.getFilterOptions(),
    []
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    productService
      .getAllProducts({ search, category, brand, sort })
      .then((data) => {
        if (active) {
          setProducts(data);
          setLoading(false);
          logActivity('SHOP', 'Filtered archive', {
            search: search || '(none)',
            category,
            brand,
            sort,
            resultCount: data.length,
          });
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, brand, sort]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setBrand('All');
    setSort('featured');
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sneaker Archive</h1>
          <p className="page-subtitle">
            {products.length} {products.length === 1 ? 'silhouette' : 'silhouettes'}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="search"
              className="form-input"
              placeholder="Search model, brand, color..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '40px', paddingRight: '34px' }}
              aria-label="Search sneakers"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="form-input"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            style={{ width: 'auto', minWidth: '150px' }}
            aria-label="Filter by brand"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'All Brands' : b}
              </option>
            ))}
          </select>

          <select
            className="form-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ width: 'auto', minWidth: '165px' }}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '32px',
        }}
        role="tablist"
        aria-label="Category filter"
      >
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              style={{
                padding: '9px 18px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                border: `1px solid ${
                  active ? 'var(--bg-inverse)' : 'var(--border-light)'
                }`,
                backgroundColor: active
                  ? 'var(--bg-inverse)'
                  : 'var(--bg-surface)',
                color: active ? 'var(--text-inverse)' : 'var(--text-secondary)',
                transition: 'all 0.2s ease',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading ? (
        <Loader label="Filtering archive..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No Matching Sneakers"
          description="Try adjusting your search query or clearing your active filters."
          actionLabel="Reset Filters"
          actionTo="/shop"
        />
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!loading && products.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '-12px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetFilters}
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
