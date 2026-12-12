# FreshCart E-Commerce Frontend

A modern, production-ready e-commerce frontend built with Next.js 16 (App Router), TypeScript, and Tailwind CSS v4. Integrates with the Route Academy public e-commerce REST API.

## Technology Stack

- **Framework**: Next.js 16.5.0 (App Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS v4
- **State Management**: React Context + Custom Hooks
- **API Client**: Custom fetch wrapper with versioned endpoints (v1/v2)
- **Authentication**: JWT token-based with localStorage persistence
- **Linting**: ESLint (Next.js recommended config)
- **Build**: Turbopack (Next.js 16 default)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── _components/        # Shared UI components
│   ├── (routes)/           # Page routes (cart, checkout, products, etc.)
│   ├── layout.tsx          # Root layout with providers
│   └── page.tsx            # Home page
├── context/                # React Context providers
│   ├── CartContext.tsx     # Cart state & actions (v2 API)
│   └── WishlistContext.tsx # Wishlist state & actions
├── lib/
│   ├── api/
│   │   ├── client.ts       # Core fetch wrapper, 401 handling
│   │   ├── services.ts     # API endpoint definitions
│   │   ├── types.ts        # TypeScript interfaces
│   │   └── hooks.ts        # useApiQuery, useApiMutation, useProductActions
│   └── utils.ts            # Utility functions
└── components/ui/          # shadcn/ui base components (installed, unused)
```

## Installation

```bash
# Clone repository
cd e-commerce

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your API base URL (defaults to https://ecommerce.routemisr.com/api/v1)

# Start development server
npm run dev

# Production build
npm run build

# Start production server
npm start
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | `https://ecommerce.routemisr.com/api/v1` | Base API URL (v1). v2 endpoints are derived automatically. |

## Development Commands

```bash
npm run dev       # Start dev server with Turbopack
npm run build     # Production build (TypeScript + ESLint + Next.js build)
npm run start     # Start production server
npm run lint      # Run ESLint
npx tsc --noEmit  # Type-check only
npm audit         # Security audit
```

## API Integration Overview

### Versioned Endpoints
- **v1** (default): Auth, Products, Categories, Brands, Wishlist, Addresses, Reviews, Orders (user), Profile
- **v2** (explicit): Cart operations, Cash orders (`POST /orders/:cartId`)

### Key Endpoints Used

| Feature | Endpoints |
|---------|-----------|
| Authentication | `POST /auth/signup`, `POST /auth/signin`, `GET /auth/verifyToken`, `GET /users/getMe` |
| Password Recovery | `POST /auth/forgotPasswords`, `POST /auth/verifyResetCode`, `PUT /auth/resetPassword` |
| Profile | `PUT /users/updateMe`, `PUT /users/changeMyPassword` |
| Cart (v2) | `GET/POST /cart`, `PUT/DELETE /cart/:productId`, `PUT /cart/applyCoupon` |
| Wishlist | `GET/POST /wishlist`, `DELETE /wishlist/:productId` |
| Orders | `GET /orders/user/:userId`, `POST /orders/:cartId` (COD), `POST /orders/checkout-session/:cartId` |
| Addresses | `GET/POST /addresses`, `DELETE /addresses/:id` |
| Reviews | `GET/POST /products/:productId/reviews`, `GET/PUT/DELETE /reviews/:reviewId` |

### Authentication Flow
1. User signs in → token stored in localStorage (if "Keep me signed in") or memory
2. Token sent as `Authorization: Bearer <token>` + `token` header on authenticated requests
3. 401 response → token cleared, `freshcart:auth-expired` event dispatched → redirect to `/login`
4. Auth guard in `Providers.tsx` verifies token once per token value (not per navigation)
5. Cart/Wishlist contexts listen for `freshcart:auth-change` + `storage` events to reset/refetch on login/logout

## Implemented Features

### Core Shopping
- [x] Product listing (home featured, all products, search with filters)
- [x] Product details with tabs (Details, Reviews, Shipping & Returns)
- [x] Add to Cart / Wishlist from product cards, detail page, related products
- [x] Cart: quantity update, remove, clear, promo code apply
- [x] Wishlist: add, remove, move to cart
- [x] Checkout: saved/custom addresses, COD + Online (Stripe) payment
- [x] Orders: user-specific order history with expandable details

### User Account
- [x] Signup / Signin with validation
- [x] "Keep me signed in" persistent sessions
- [x] Forgot password → verify code → reset password flow
- [x] Profile: edit name/email/phone, change password
- [x] Addresses: CRUD with validation

### UI/UX
- [x] Responsive layouts (320px – 1440px+)
- [x] Loading, empty, error, success states
- [x] Toast notifications for actions
- [x] Accessible forms (labels, ARIA, keyboard navigation)
- [x] No horizontal overflow at any breakpoint

### Technical
- [x] TypeScript strict mode (zero errors)
- [x] ESLint (zero errors/warnings)
- [x] Production build succeeds
- [x] Zero npm audit vulnerabilities
- [x] No hardcoded secrets or credentials

## Known Backend Limitations

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| **No pre-order shipping/tax breakdown** | Backend always adds `shippingPrice: 100` + `taxPrice: 20` regardless of cart total. "Free shipping on 500 EGP" is not honored. | UI shows "Calculated at checkout" + "Additional shipping and tax charges may apply. Final total confirmed at order placement." Never claims "FREE" shipping. |
| **Duplicate product slugs** | **RESOLVED** — URLs now include ObjectId: `/products/{slug}-{id}` (e.g., `/products/woman-shawl-6428ebc6dc1175abc65ca0b9`). Each product variant is uniquely addressable. `GET /products/:id` fetches by ObjectId directly. | Centralized `buildProductUrl`/`parseProductUrl` in `src/lib/product-url.ts`. All product links updated. 404 for invalid/missing IDs. |
| **No remove-coupon endpoint** | Coupon can only be cleared by refetching cart. | "Remove" promo button removed from UI. |
| **No contact form endpoint** | Contact form submission not connected to backend. | Form shows notice: "Form submission is not connected to a backend endpoint." |
| **One review per product per user** | Backend enforces this. Update/Delete respect ownership. | ReviewsTab uses nested `GET /products/:productId/reviews`. Create uses `POST`. Update/Delete via `PUT/DELETE /reviews/:id` (owner only). |

## Testing Results

### Browser-Verified Flows (Real Backend)
| Journey | Status |
|---------|--------|
| Signup → Login → Browse → Product Details | ✅ |
| Add to Cart → Update Quantity → Checkout COD | ✅ Order created (201), cart cleared, success dialog |
| Add to Cart → Checkout Online (Stripe) | ✅ Session created, redirect to `checkout.stripe.com` |
| Wishlist → Add to Cart → Remove | ✅ |
| Address Management (Add/Delete) | ✅ |
| Profile Edit / Password Change | ✅ |
| Password Recovery (Forgot → Code → Reset) | ✅ |
| Logout → Login Different Account | ✅ Token cleared, cart/wishlist reset |
| Expired Token Handling | ✅ Redirects to `/login`, no loops |

### Quality Gates
- `npx tsc --noEmit` → **0 errors**
- `npm run lint` → **0 errors, 0 warnings**
- `npm run build` → **Success (21 routes)**
- `npm audit` → **0 vulnerabilities**
- Browser console → No application errors (only pre-existing LCP/image aspect ratio warnings from Next.js)

### Routes Tested (21 total)
```
/, /_not-found, /about, /brands, /cart, /categories, /checkout, /contact,
/forgot-password, /login, /orders, /products, /products/[productId], /products/search,
/profile, /profile/addresses, /reset-password, /signup, /verify-code, /wishlist
```

### Product Routing (Resolved)
- **Format**: `/products/{slug}-{objectId}` (e.g., `/products/woman-shawl-6428ebc6dc1175abc65ca0b9`)
- **Centralized helpers**: `src/lib/product-url.ts` (`buildProductUrl`, `parseProductUrl`, `extractProductId`, `isValidObjectId`)
- **Direct ObjectId lookup**: `GET /products/:id` fetches exact product variant
- **404 handling**: Invalid ObjectId format or missing product → proper 404 page
- **All product links updated**: Home featured, catalog, search, related products, cart, wishlist, orders

## Deployment

```bash
# Build for production
npm run build

# Deploy .next/ directory + public/ to your hosting platform
# (Vercel, Netlify, Docker, etc.)

# Ensure NEXT_PUBLIC_API_BASE_URL is set in production environment
```

### Vercel (Recommended)
```bash
vercel --prod
# Add NEXT_PUBLIC_API_BASE_URL in Vercel dashboard → Settings → Environment Variables
```

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Security Notes

- Tokens never logged or exposed in client code
- All authenticated requests require valid JWT
- 401 handling prevents redirect loops
- No sensitive data in localStorage except auth token (opt-in via "Keep me signed in")
- XSS-safe: no `dangerouslySetInnerHTML`, all user input escaped via React
- CSRF protection: API uses token header + Authorization header

## License

MIT — Free for educational and commercial use.