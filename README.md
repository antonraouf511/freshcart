# FreshCart

A grocery and general-goods storefront built with Next.js 16 (App Router), TypeScript and Tailwind CSS v4, backed by the Route Academy e-commerce REST API.

**Live demo:** https://freshcart-sigma-six.vercel.app

## Screenshots

> Placeholders: add the images to `docs/` with these file names and they will show up here.

| Home | Products | Checkout |
|------|----------|----------|
| ![Home page](docs/screenshot-home.png) | ![Product catalog](docs/screenshot-products.png) | ![Checkout](docs/screenshot-checkout.png) |

- `docs/screenshot-home.png`: home page with the hero slider and categories
- `docs/screenshot-products.png`: `/products` catalog grid with pagination
- `docs/screenshot-checkout.png`: `/checkout` with the cash and card payment options

## What it does

- **Products** (`/products`): server-rendered catalog, 24 products per page with previous/next pagination, filterable by category (`?category=<id>`). `/products/search` adds keyword, category, brand and sort filters.
- **Product detail** (`/products/<slug>-<id>`): gallery, price and discount, stock, add to cart or wishlist, and related products.
- **Reviews**: read a product's reviews on its detail page; signed-in users can post a rating and review.
- **Cart** (`/cart`): change quantities, remove items, clear the cart and apply a coupon.
- **Checkout** (`/checkout`): pick or enter a shipping address, then pay **cash on delivery** or **by card via Stripe** (redirects to Stripe's hosted checkout page and back to `/orders`).
- **Orders** (`/orders`): the signed-in user's order history.
- **Wishlist** (`/wishlist`): saved products, with add to cart and remove.
- **Profile** (`/profile`, `/profile/addresses`): update name, email and phone, change password, and manage saved addresses.
- **Accounts**: sign up, sign in, and forgot/verify-code/reset password.
- Browsing pages: home, categories, brands, about and contact.

## Tech stack

- Next.js 16.5 (App Router, Turbopack, React Compiler), React 19
- TypeScript 5
- Tailwind CSS v4
- React Context for cart and wishlist state
- Upstash Redis (REST) for sessions and rate limits in production; built-in `node:sqlite` locally

## Authentication and security

The browser never sees or stores the API's JWT. Nothing auth-related is kept in `localStorage`.

### Session flow

1. Sign-in, sign-up and every authenticated call go to the server-side gateway at
   [`src/app/api/freshcart/[...path]/route.ts`](src/app/api/freshcart/%5B...path%5D/route.ts),
   not to the upstream API.
2. On a successful sign-in or sign-up, the gateway takes the upstream JWT and stores it server-side through
   [`src/lib/session.ts`](src/lib/session.ts). It then gives the browser only a random 256-bit session id in the
   `freshcart_session` cookie: `httpOnly`, `SameSite=Lax`, `Secure` in production, `Priority=High`.
   - With "Keep me signed in", the cookie and session last until the JWT expires.
   - Without it, the cookie is a browser-session cookie, and the server also ends the session after 12 hours.
   - A password change rotates the session id. Sign-out (`DELETE /api/freshcart/v1/session`) revokes it on the server.
3. For each request, the gateway looks up the session, attaches the stored token (`Authorization` and `token`
   headers) and forwards the call upstream. It strips any `token`, `password`, `authorization`, `resetCode` or `secret`
   fields from the response before relaying it.
4. [`src/proxy.ts`](src/proxy.ts) (Next.js 16 middleware) checks the session for protected pages
   (`/checkout`, `/orders`, `/profile`, `/wishlist`) and redirects to `/login?redirect=…` when there is none.

Public catalog reads (products, categories, brands, reviews) go straight to the upstream API and need no session.

### Gateway protections

- **Endpoint allow-list.** Only listed `METHOD path` pairs are forwarded: account endpoints, wishlist, addresses,
  reviews, the user's own orders, the v2 cart, cash orders and Stripe checkout sessions. Everything else gets `404`.
  Ids must be 24-character hex ObjectIds, and `orders/user/:id` must match the signed-in user.
- **CSRF checks.** Requests must send `X-FreshCart: 1`, and non-GET requests must have an `Origin` matching the
  request host or `APP_URL`.
- **Body field allow-listing.** Account endpoints forward only known fields (for example sign-up: `name`, `email`,
  `password`, `rePassword`, `phone`), so extra fields such as `role` are dropped. Bodies must be JSON objects of 16 KB
  or less.
- **Rate limiting** (fixed window). Keys are SHA-256 hashed, so emails and IPs are never stored in plain text.

  | Endpoint | Window | Per IP | Per email | Per user | Global |
  |---|---|---|---|---|---|
  | `auth/signin` | 15 min | 20 | 8 | | |
  | `auth/signup` | 60 min | 5 | | | |
  | `auth/forgotPasswords` | 15 min | 5 | 3 | | |
  | `auth/verifyResetCode` | 15 min | 10 | 5 | | 100 |
  | `auth/resetPassword` | 15 min | 5 | 5 | | |
  | `users/changeMyPassword` | 15 min | 20 | | 5 | |

  The client IP comes from `X-Forwarded-For`, trusting only `TRUSTED_PROXY_HOPS` entries (1 on Vercel). If no
  trusted IP is available, all clients share one IP bucket with a 10× limit. A successful sign-in or password change
  clears that account's counter.
- **Stripe redirect check.** A checkout session is relayed only if its URL is `https://checkout.stripe.com`. The
  return URL is set on the server (`APP_URL` or the request origin, plus `/orders`).

### Security headers ([`next.config.ts`](next.config.ts))

Applied to every route:

- `Content-Security-Policy`: `default-src 'self'`; scripts from self (`'unsafe-inline'` for Next.js inline
  scripts, `'unsafe-eval'` in dev only); images and `connect-src` limited to self and the API origin;
  `frame-src 'none'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`;
  `upgrade-insecure-requests` in production.
- `Strict-Transport-Security: max-age=63072000; includeSubDomains` (production only).
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`. The `X-Powered-By` header is turned off.

### Session storage ([`src/lib/session.ts`](src/lib/session.ts))

- **Upstash Redis.** Used when `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are set, and required on
  serverless hosts (detected via `VERCEL`, `NETLIFY` or `AWS_LAMBDA_FUNCTION_NAME`). Sessions are stored under
  hashed keys with a `PXAT` expiry. The URL must be `https://`. If the store is missing or misconfigured on a
  serverless host, the error is logged once and authenticated requests fail closed.
- **SQLite fallback.** For a single machine (local development or one self-hosted server), sessions and
  rate-limit counters go to `node:sqlite` at `$TMPDIR/freshcart-sessions/sessions.sqlite` (directory mode `0700`).
  This needs Node 22.13 or newer.

## Environment variables

Every variable the code reads (`grep -rn process.env src next.config.ts`):

| Variable | Required on Vercel | Description |
|---|---|---|
| `UPSTASH_REDIS_REST_URL` | **Yes** | Upstash Redis REST URL (`https://…`) for sessions and rate limits. Leave empty locally to use SQLite. |
| `UPSTASH_REDIS_REST_TOKEN` | **Yes** | Upstash Redis REST token that goes with the URL above. |
| `APP_URL` | **Yes** (recommended) | Public site origin, e.g. `https://freshcart-sigma-six.vercel.app`. Used for the Stripe return URL and as an accepted `Origin`. Without it, the request host is used. |
| `NEXT_PUBLIC_API_BASE_URL` | No | Upstream API base. Defaults to `https://ecommerce.routemisr.com/api/v1`. It is inlined at build time and also sets the CSP image/connect origin. |
| `TRUSTED_PROXY_HOPS` | No | Number of reverse proxies that append to `X-Forwarded-For`, used for per-IP rate limits. Defaults to `1` on Vercel and `0` elsewhere (header ignored). |
| `VERCEL`, `NETLIFY`, `AWS_LAMBDA_FUNCTION_NAME` | Set by the platform | Read-only detection of serverless hosts, which makes Redis mandatory. `VERCEL` also sets the proxy-hop default. Don't set them yourself. |
| `NODE_ENV` | Set by Next.js | `production` turns on HSTS, `upgrade-insecure-requests` and `Secure` cookies, and drops `'unsafe-eval'`. |

Copy [`.env.example`](.env.example) to `.env.local` to start.

## Getting started

Requires Node.js **22.13+**. That is needed for the local SQLite session store, and `package.json` `engines` enforces it.

```bash
git clone https://github.com/antonraouf511/freshcart.git
cd freshcart
npm ci
cp .env.example .env.local   # every value can stay empty for local development
npm run dev                  # http://localhost:3000
```

Other scripts:

```bash
npm run build   # production build (prerendering fetches categories/brands from the upstream API)
npm start       # serve the production build
npm run lint    # ESLint
```

## Project structure

```
src/
├── app/
│   ├── api/freshcart/[...path]/route.ts  # auth/session gateway
│   ├── _components/                       # UI components
│   ├── products/                          # catalog, search, product detail
│   ├── cart/ checkout/ orders/ wishlist/ profile/
│   ├── login/ signup/ forgot-password/ verify-code/ reset-password/
│   └── layout.tsx, page.tsx, Providers.tsx
├── context/            # CartContext, WishlistContext
├── lib/
│   ├── api/            # client (fetch wrapper), services, types, hooks, token
│   └── session.ts      # server session store + rate limiting
└── proxy.ts            # route protection (Next.js 16 middleware)
```

## Deployment (Vercel)

1. Import the repository in Vercel. The build command (`next build`) is detected automatically.
2. Create an Upstash Redis database, either through the Vercel Marketplace or at upstash.com.
3. Set `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` and `APP_URL` for Production (and Preview if you use it).
4. Deploy.

## License

Educational project built on the Route Academy public e-commerce API.
