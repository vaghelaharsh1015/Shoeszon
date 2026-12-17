import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const { totalCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          to="/"
          className="brand-logo"
          onClick={closeMobile}
          aria-label="SHOESZON Home"
          style={{ display: 'inline-flex', alignItems: 'center' }}
        >
          <img
            src="/images/logo.svg"
            alt="SHOESZON"
            style={{ height: '34px', width: 'auto', objectFit: 'contain' }}
          />
        </Link>

        <nav className="header-nav" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Showcase
          </NavLink>
          <NavLink
            to="/shop"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Shop
          </NavLink>
          <NavLink
            to="/wishlist"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Wishlist
          </NavLink>
        </nav>

        <div className="header-actions">
          {isAuthenticated ? (
            <button
              type="button"
              className="icon-btn"
              onClick={logout}
              title={`Signed in as ${user?.name || user?.email} — Click to sign out`}
              aria-label="Sign out"
            >
              <User size={19} strokeWidth={1.75} />
            </button>
          ) : (
            <Link
              to="/login"
              className="icon-btn"
              aria-label="Sign in"
              title="Sign in"
            >
              <User size={19} strokeWidth={1.75} />
            </Link>
          )}

          <Link
            to="/wishlist"
            className="icon-btn"
            aria-label={`Wishlist (${wishlistCount})`}
          >
            <Heart size={19} strokeWidth={1.75} />
            {wishlistCount > 0 && (
              <span className="badge-count">{wishlistCount}</span>
            )}
          </Link>

          <Link
            to="/cart"
            className="icon-btn"
            aria-label={`Shopping bag (${totalCount})`}
          >
            <ShoppingBag size={19} strokeWidth={1.75} />
            {totalCount > 0 && <span className="badge-count">{totalCount}</span>}
          </Link>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className="nav-link" onClick={closeMobile}>
            Showcase
          </NavLink>
          <NavLink to="/shop" className="nav-link" onClick={closeMobile}>
            Shop All
          </NavLink>
          <NavLink to="/wishlist" className="nav-link" onClick={closeMobile}>
            Wishlist ({wishlistCount})
          </NavLink>
          <NavLink to="/cart" className="nav-link" onClick={closeMobile}>
            Bag ({totalCount})
          </NavLink>
          {isAuthenticated ? (
            <button
              type="button"
              className="nav-link"
              style={{ textAlign: 'left' }}
              onClick={() => {
                logout();
                closeMobile();
              }}
            >
              Sign Out ({user?.name})
            </button>
          ) : (
            <NavLink to="/login" className="nav-link" onClick={closeMobile}>
              Sign In
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
