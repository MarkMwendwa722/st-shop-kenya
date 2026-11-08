'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { type Product } from '@/lib/data/products';
import { useCatalog } from '@/components/layout/catalog-provider';
import { money } from '@/lib/utils';
import { useShop, type CartRow } from '@/components/layout/shop-provider';
import { ProductArtwork } from '@/components/products/product-artwork';

export function CartPage() {
  const shop = useShop();
  const products = useCatalog();
  if (!shop.hydrated) return <main className="container page-main" />;
  const rows = shop.cart
    .map((row) => ({ row, product: products.find((p) => p.id === row.productId) }))
    .filter((item): item is { row: CartRow; product: Product } => !!item.product);
  if (!rows.length)
    return (
      <main className="container page-main">
        <div className="empty-state">
          <ShoppingCart size={38} color="#7893a7" />
          <h2>Your cart is ready for a good find.</h2>
          <p>Add something useful and it will be waiting here.</p>
          <Link className="btn btn-blue" href="/products">
            Explore products <ArrowRight size={14} />
          </Link>
        </div>
      </main>
    );
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h1 style={{ fontSize: 28, margin: 0 }}>Your shopping cart</h1>
          <p>
            {shop.count} item{shop.count === 1 ? '' : 's'} in your bag
          </p>
        </div>
        <Link className="text-link" href="/products">
          <ArrowLeft size={13} /> Continue shopping
        </Link>
      </div>
      <div className="cart-layout">
        <section>
          {rows.map(({ row, product }) => (
            <article className="cart-line" key={row.productId} data-testid={`row-cart-${product.id}`}>
              <Link href={`/products/${product.slug}`}>
                <ProductArtwork product={product} />
              </Link>
              <div>
                <Link
                  href={`/products/${product.slug}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <h3>{product.name}</h3>
                </Link>
                <p>
                  {product.brand} · {money(product.price)} each
                </p>
                <div className="qty-control">
                  <button
                    onClick={() => shop.qty(product.id, row.quantity - 1)}
                    aria-label="Decrease item quantity"
                  >
                    <Minus size={13} />
                  </button>
                  <span>{row.quantity}</span>
                  <button
                    onClick={() => shop.qty(product.id, row.quantity + 1)}
                    aria-label="Increase item quantity"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
              <div>
                <strong>{money(product.price * row.quantity)}</strong>
                <button
                  className="icon-button"
                  style={{ display: 'flex', gap: 4, fontSize: 13 }}
                  onClick={() => shop.remove(product.id)}
                  data-testid={`button-remove-${product.id}`}
                >
                  <X size={13} /> Remove
                </button>
              </div>
            </article>
          ))}
        </section>
        <CartSummary />
      </div>
    </main>
  );
}

export function CartSummary({ checkoutLink = true }: { checkoutLink?: boolean }) {
  const shop = useShop();
  return (
    <aside className="cart-summary">
      <h2>Order summary</h2>
      <div className="summary-row">
        <span>Subtotal</span>
        <strong>{money(shop.subtotal)}</strong>
      </div>
      <div className="summary-row">
        <span>Delivery estimate</span>
        <strong>{shop.delivery ? money(shop.delivery) : 'Complimentary'}</strong>
      </div>
      <div className="summary-row">
        <span>Pickup</span>
        <strong>Free</strong>
      </div>
      <div className="summary-row total">
        <span>Total</span>
        <strong>{money(shop.total)}</strong>
      </div>
      <p>
        Final delivery details are confirmed before order placement. This demo does not process
        payments.
      </p>
      {checkoutLink && (
        <Link className="btn btn-blue" href="/checkout" data-testid="link-proceed-checkout">
          Continue to checkout <ArrowRight size={14} />
        </Link>
      )}
    </aside>
  );
}
