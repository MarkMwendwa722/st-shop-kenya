# ST SHOP Kenya

A Nairobi shop for practical everyday finds, set up as a pnpm workspace:

- the storefront at the repo root (Next.js, port 3000), including public `/api` routes
- `apps/admin` — the admin dashboard (Next.js, port 3001)
- `apps/api` — optional standalone API for local use (port 4000)

The database is MongoDB. Shop data is `products` and `orders`. Order line items are stored on the order. Categories are a field on each product, and the cart stays in the browser. The dashboard login is a single document in `admins`.

## Requirements

- Node.js 22+
- pnpm 10+

## Getting started

```bash
pnpm install
pnpm dev:all
```

That starts the storefront, admin, and optional standalone API:

| App        | URL                         |
| ---------- | --------------------------- |
| Storefront | http://localhost:3000       |
| Admin      | http://localhost:3001       |
| API routes | http://localhost:3000/api   |

You can also start them separately with `pnpm dev`, `pnpm dev:admin` and `pnpm dev:api`.

Copy `.env.example` to `.env.local` (storefront) and set `MONGODB_URI`. The same variable can live in `apps/api/.env` for the standalone API. The database name in that string is `st-shop`. In Atlas, open Network Access and allow this machine's IP (and `0.0.0.0/0` for Vercel), otherwise the cluster closes the connection during the TLS handshake. On first launch the API fills `products` from the bundled catalogue when that collection is empty. Later edits in the admin are kept.

## Admin

Open http://localhost:3001 and sign in with a username or email and a password. The first launch creates one admin in the `admins` collection: `admin` or `admin@stshop.ke`, password `admin123`. After sign-in, a side drawer opens the dashboard, Products, and Orders.

Set `ADMIN_USERNAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before that first launch if you want a different account. Those values are only used to create the admin when the collection is empty.

## Scripts

| Command            | Purpose                                      |
| ------------------ | -------------------------------------------- |
| `pnpm dev`         | Storefront at http://localhost:3000          |
| `pnpm dev:api`     | API at http://localhost:4000                 |
| `pnpm dev:admin`   | Admin at http://localhost:3001               |
| `pnpm dev:all`     | Storefront, API and admin together           |
| `pnpm build`       | Production build of the storefront           |
| `pnpm build:all`   | Production build of the storefront and admin |
| `pnpm start:all`   | Storefront, API and admin in production      |
| `pnpm typecheck`   | Typecheck the storefront                     |

## Deploy (Vercel)

The production API lives on the storefront as `/api/*` (no separate Render free host, so no minute-long cold starts).

On the storefront Vercel project set:

- `MONGODB_URI` (server-only)
- `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- optional `ADMIN_SESSION_SECRET`

If the admin app is a second Vercel project, set:

- `NEXT_PUBLIC_API_URL=https://st-shop-kenya.vercel.app/api`
- `NEXT_PUBLIC_STORE_URL=https://st-shop-kenya.vercel.app`

In Atlas Network Access, allow Vercel egress (`0.0.0.0/0` is the usual choice for serverless).

Local production-style run on one machine:

```bash
pnpm install
pnpm build:all
pnpm start:all
```

Health check: `GET /api/health` should return `{ ok: true, collections: [...] }`.

## Notes

- Checkout records an order in the database and keeps a copy in this browser so the shopper can reopen it. Payment is not taken on the site.
- Cart and wishlist stay in localStorage (`st-shop-cart-v1`, `st-shop-wishlist-v1`, `st-shop-orders-v1`).
- Product artwork is icon-based. There are no product photographs.
- Free delivery applies once the subtotal reaches KES 25,000. Otherwise delivery is KES 350.
