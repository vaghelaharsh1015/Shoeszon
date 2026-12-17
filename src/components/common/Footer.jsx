import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link
              to="/"
              className="brand-logo"
              aria-label="SHOESZON Home"
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              <img
                src="/images/logo.svg"
                alt="SHOESZON"
                style={{ height: '30px', width: 'auto', objectFit: 'contain' }}
              />
            </Link>
            <p className="footer-brand-desc">
              Architectural footwear curated for minimalist form, technical
              craftsmanship, and everyday movement.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Explore</h3>
            <ul className="footer-links">
              <li>
                <Link to="/">3D Showcase</Link>
              </li>
              <li>
                <Link to="/shop">Shop All</Link>
              </li>
              <li>
                <Link to="/wishlist">Wishlist</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Bag</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account</h3>
            <ul className="footer-links">
              <li>
                <Link to="/login">Sign In</Link>
              </li>
              <li>
                <Link to="/signup">Create Account</Link>
              </li>
              <li>
                <Link to="/checkout">Checkout</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Client Care</h3>
            <ul className="footer-links">
              <li>Complimentary shipping over $250</li>
              <li>30-day unworn returns</li>
              <li>concierge@shoeszon.studio</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SHOESZON. All rights reserved.</span>
          <span>Minimalist Footwear Architecture</span>
        </div>
      </div>
    </footer>
  );
}
