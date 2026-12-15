# SHOESZON — Architectural 3D Sneaker E-Commerce Frontend

A minimalist, premium sneaker e-commerce frontend built with **React 18**, **Vite**, **React Router DOM**, **Lucide React**, and **CSS3 3D transforms**, architected for seamless future integration with **Node.js + Express.js + MongoDB**.

---

## Key Features

- **3D Circular Shoe Carousel (`CircularShoeCarousel`)**:
  - Perspective-driven 3D orbital transitions (`rotateY`, `rotateZ`, `translate3d`, `scale`, `blur`) for incoming and outgoing sneakers.
  - Rapid-click animation lock to prevent visual glitches.
  - Mouse drag, touch swipe, keyboard arrow navigation, Prev/Next buttons, `01 / 07` counter, and clickable thumbnail gallery.
  - Synchronized product title, price, colorway, stock status, size selection grid, pill-shaped **Add to Bag** CTA, and expandable **Product Details** accordion.
- **Full Storefront Pages**:
  - **Showcase (`/`)**: 3D circular sneaker showcase + Curated Archive preview.
  - **Shop (`/shop`)**: Live search, category pills, brand filter, and sorting.
  - **Product Details (`/product/:id`)**: Multi-angle thumbnail viewer, EU size selector, specifications, and related silhouettes.
  - **Shopping Bag (`/cart`)**: Quantity controls, item removal, free shipping threshold ($250), and `localStorage` persistence.
  - **Wishlist (`/wishlist`)**: Save/remove sneakers and one-click move to bag.
  - **Auth (`/login`, `/signup`)**: Clean authentication UI wired to `authService`.
  - **Checkout (`/checkout`)**: Shipping form, bag summary, and order confirmation via `orderService`.

---

## Project Structure

```text
src/
├── components/
│   ├── carousel/      # 3D CircularShoeCarousel & orbital CSS
│   ├── common/        # Header, Footer, ProductCard, EmptyState, Loader
│   └── product/       # SizeGrid, ProductDetailsAccordion
├── context/           # AuthContext, CartContext, WishlistContext
├── data/              # Demo sneaker catalog (MongoDB-compatible schema)
├── pages/             # Home, Shop, ProductDetail, Cart, Wishlist, Login, Signup, Checkout
├── services/          # Centralized API client & domain services
└── styles/            # Design tokens, global styles, and layout CSS
```

---

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Connecting Your Future Node.js + Express + MongoDB Backend

All data access is isolated in `src/services/`:

1. Update `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_USE_MOCK_API=false
   ```
2. Implement the expected REST endpoints on your Express server:
   - `GET /api/products` (supports `?search=&category=&brand=&sort=`)
   - `GET /api/products/:id`
   - `GET /api/cart`, `PUT /api/cart`, `DELETE /api/cart`
   - `GET /api/wishlist`, `PUT /api/wishlist`
   - `POST /api/auth/login`, `POST /api/auth/register` (returns `{ token, user }`)
   - `POST /api/orders`
3. `src/services/apiClient.js` automatically attaches `Authorization: Bearer <token>` from `localStorage` (`shoeszon_token`) to all authenticated requests.
