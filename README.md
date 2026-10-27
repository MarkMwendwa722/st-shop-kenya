# ST SHOP — Zentora Kenya Storefront

A demo ecommerce storefront for Zentora, a Nairobi CBD retailer of practical
everyday finds — appliances, agriculture equipment, bikes, tablets, tools and
home goods. Built with Next.js (App Router), React 19 and Tailwind CSS v4.

All shopping flows are frontend-only demos: cart, wishlist and order history are
stored in the browser's localStorage. No backend, authentication or payment
processing is connected.

## Requirements

- Node.js 20.9+
- pnpm 10+

## Getting started

```bash
pnpm install
pnpm dev        # development server at http://localhost:3000
```

## Scripts

| Command           | Purpose                              |
| ----------------- | ------------------------------------ |
| `pnpm dev`        | Start the dev server (Turbopack)     |
| `pnpm build`      | Production build                     |
| `pnpm start`      | Serve the production build           |
| `pnpm typecheck`  | Run `tsc --noEmit`                   |

## Project structure

```
app/                  Next.js App Router pages, layout, globals.css
components/
  layout/             Header, footer, floating contact, ShopProvider
  home/               Hero carousel, trust pillars, category showcase
  products/           Product artwork, card and grid
  catalog/            Catalog page, filters, sorting, pagination
  shop/               Cart, checkout, account, orders, wishlist, search
  info/               Static info pages (about, contact, help, ...)
lib/
  data/products.ts    Static product and category dataset
  utils.ts            Formatting, WhatsApp links, search-param helpers
public/               Favicon and robots.txt
```

## Notes

- Product artwork is icon-based (Lucide); there are no product photographs.
- localStorage keys `zentora-cart-v1`, `zentora-wishlist-v1` and
  `zentora-orders-v1` preserve the previous storefront's data format.
- Checkout creates a local demo order only — no real order is submitted.

## Deployment

Deploy to Vercel with default settings — Vercel auto-detects the Next.js
project. No environment variables are required.
