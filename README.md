# SHOESZON — Architectural 3D Sneaker E-Commerce Frontend

A minimalist sneaker e-commerce frontend built with **React 18**, **Vite**, **React Router DOM**, **Lucide React**, and **CSS3 3D transforms**, structured for future integration with **Node.js + Express.js + MongoDB**.

---

## Key Features

- **Full-Width 3D Showcase (`/`)**:
  - **Mode 1 (`orbit`):** Full-width diagonal 3D arc with all 7 sneakers sitting on a shared curved SVG guide line, top-left active counter (`01 / 07`), large uppercase heading, price, `View details →`, bottom-center `DRAG THE WHEEL` dial scrubber, bottom-right size grid, mouse-wheel inertia & snap, unified Pointer Events drag, and keyboard navigation.
  - **Mode 2 (`detail`):** Opens in-place via `ShowcaseDetail` without leaving `/`, featuring the large isolated sneaker on the left-center, EU size selector, pill **Add to bag** CTA (turns red/confirmed after adding), wishlist toggle, **View full details →** link to `/product/:id`, product-only gallery thumbnails, prev/next counter, and **Close ✕** / `Escape`.
- **Individual Product Details (`/product/:id`)**:
  - Large product image, `VerticalMiniCarousel` 3D switcher, EU size grid, stock enforcement, Add to Bag, Wishlist toggle, expandable specs, and related silhouettes.
- **Storefront Routes**:
  - `/` — 50/50 Split-Screen 3D Showcase
  - `/shop` — Live search, category pills, brand filter, and sorting
  - `/product/:id` — Individual product details & vertical mini 3D carousel
  - `/cart` — Quantity controls (clamped to `stockCount`), removal, and `localStorage` persistence
  - `/wishlist` — Saved product IDs with one-click move to bag
  - `/login` & `/signup` — Demo-only local authentication (salted SHA-256 via `crypto.subtle`)
  - `/checkout` — Protected by `ProtectedRoute`; form validation and simulated demo order confirmation
  - `*` — `NotFoundPage`

---

## Project Structure

```text
src/
├── components/
│   ├── carousel/      # Circular360Carousel, ShowcaseDetail, VerticalMiniCarousel
│   ├── common/        # Header, Footer, ProductCard, ProtectedRoute, EmptyState, Loader
│   └── product/       # SizeGrid, ProductDetailsAccordion
├── context/           # AuthContext, CartContext, WishlistContext
├── data/              # Demo sneaker catalog (src/data/products.js)
├── pages/             # Home, Shop, ProductDetail, Cart, Wishlist, Login, Signup, Checkout, NotFound
├── services/          # apiClient, productService, cartService, wishlistService, authService, orderService
├── styles/            # Design tokens, global styles, and layout CSS
└── utils/             # activityLogger, cartUtils, formatPrice, orbitMath
```

---

## Running & Testing

```bash
npm install
npm run dev
npm test
npm run build
```

---

## Connecting a Future Node.js + Express + MongoDB Backend

1. Copy `.env.example` to `.env` and configure:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_USE_MOCK_API=false
   ```
   *(Mock mode defaults to `true` only in development; production builds require a real API unless explicitly overridden.)*
2. Implement the REST endpoints expected by `src/services/`:
   - `GET /api/products` (`?search=&category=&brand=&sort=`) and `GET /api/products/:id`
   - `GET /api/cart`, `PUT /api/cart`, `DELETE /api/cart`
   - `GET /api/wishlist`, `PUT /api/wishlist`, `DELETE /api/wishlist`
   - `POST /api/auth/login`, `POST /api/auth/register` (server-side password hashing & JWT)
   - `POST /api/orders` (server-side price, stock, and total recomputation)
3. `src/services/apiClient.js` attaches `Authorization: Bearer <token>`, enforces a 15s `AbortController` timeout, handles `204` responses, and triggers logout on `401`.
