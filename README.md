# ST SHOP Kenya

A Nairobi shop for practical everyday finds, set up as a pnpm workspace:

- the storefront at the repo root (Next.js, port 3000)
- `apps/api` — the shop API (Node.js and MongoDB, port 4000)
- `apps/admin` — the admin dashboard (Next.js, port 3001)

The database is MongoDB. Shop data is `products` and `orders`. Order line items are stored on the order. Categories are a field on each product, and the cart stays in the browser. The dashboard login is a single document in `admins`.

## Requirements

- Node.js 22+
- pnpm 10+

## Getting started

```bash
pnpm install
pnpm dev:all
```

That starts all three:

| App        | URL                    |
| ---------- | ---------------------- |
| Storefront | http://localhost:3000  |
| Admin      | http://localhost:3001  |
| API        | http://localhost:4000  |

You can also start them separately with `pnpm dev`, `pnpm dev:admin` and `pnpm dev:api`.

Put the Atlas connection string in `apps/api/.env` as `MONGODB_URI`. The database name in that string is `st-shop`. In Atlas, open Network Access and allow this machine's IP, otherwise the cluster closes the connection during the TLS handshake. On first launch the API fills `products` from the bundled catalogue when that collection is empty. Later edits in the admin are kept.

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

## Deploy.

Build once, then run all three on the server:

```bash
pnpm install
pnpm build:all
pnpm start:all
```

The storefront listens on port 3000, the admin dashboard on 3001, and the API on 4000. Set `MONGODB_URI` in `apps/api/.env` before starting. Set `NEXT_PUBLIC_API_URL` to the public API address before `pnpm build:all` when the browser will not be on the same machine.

## Notes

- Checkout records an order in the database and keeps a copy in this browser so the shopper can reopen it. Payment is not taken on the site.
- Cart and wishlist stay in localStorage (`st-shop-cart-v1`, `st-shop-wishlist-v1`, `st-shop-orders-v1`).
- Product artwork is icon-based. There are no product photographs.
- Free delivery applies once the subtotal reaches KES 25,000. Otherwise delivery is KES 350.
