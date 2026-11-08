'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, CircleHelp, PackageCheck } from 'lucide-react';
import { useCatalog } from '@/components/layout/catalog-provider';
import { money } from '@/lib/utils';
import { useShop } from '@/components/layout/shop-provider';
import { ProductArtwork } from '@/components/products/product-artwork';
import { AccountNav } from './account';

export function OrdersPage() {
  const shop = useShop();
  if (!shop.hydrated) return <main className="container page-main" />;
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h1 style={{ fontSize: 27, margin: 0 }}>Order history</h1>
          <p>Orders you place in this browser are listed here and recorded for the shop.</p>
        </div>
      </div>
      <div className="account-layout">
        <AccountNav />
        <section>
          {shop.orders.length ? (
            shop.orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div>
                  <small>ORDER REFERENCE</small>
                  <strong>{order.id}</strong>
                </div>
                <div>
                  <small>PLACED</small>
                  <strong>{order.date}</strong>
                </div>
                <div>
                  <small>STATUS</small>
                  <span className="order-status">{order.status}</span>
                </div>
                <div>
                  <strong>{money(order.total)}</strong>
                  <Link className="text-link" href={`/account/orders/${order.id}`}>
                    View details <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <PackageCheck size={35} />
              <h2>No demo orders yet</h2>
              <p>Your order history will show here after a checkout demo.</p>
              <Link className="btn btn-blue" href="/products">
                Find something useful
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export function OrderDetailPage({ id }: { id: string }) {
  const shop = useShop();
  const products = useCatalog();
  if (!shop.hydrated) return <main className="container page-main" />;
  const order = shop.orders.find((item) => item.id === id);
  if (!order)
    return (
      <main className="container page-main">
        <div className="empty-state">
          <CircleHelp size={32} />
          <h2>We couldn't find that order.</h2>
          <p>Try an order created in this browser, or browse your order history.</p>
          <Link className="btn btn-blue" href="/account/orders">
            Order history
          </Link>
        </div>
      </main>
    );
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h1 style={{ fontSize: 27, margin: 0 }}>Order {order.id}</h1>
          <p>
            Placed {order.date} · {order.status}
          </p>
        </div>
        <Link className="text-link" href="/account/orders">
          <ArrowLeft size={13} /> All orders
        </Link>
      </div>
      <div className="cart-layout">
        <section className="form-card">
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Items in this order</h2>
          {order.items.map((row) => {
            const product = products.find((p) => p.id === row.productId);
            return product ? (
              <div className="order-item" key={row.productId}>
                <ProductArtwork product={product} />
                <div>
                  <strong>{product.name}</strong>
                  <span>
                    {row.quantity} × {money(product.price)}
                  </span>
                </div>
              </div>
            ) : null;
          })}
        </section>
        <div className="cart-summary">
          <h2>Order details</h2>
          <div className="summary-row">
            <span>Customer</span>
            <strong>{order.customer}</strong>
          </div>
          <div className="summary-row">
            <span>Phone</span>
            <strong>{order.phone}</strong>
          </div>
          <div className="summary-row total">
            <span>Demo total</span>
            <strong>{money(order.total)}</strong>
          </div>
          <p style={{ color: '#6f6f6f', fontSize: 13 }}>
            No payment was collected. ST SHOP would confirm your order with you directly.
          </p>
        </div>
      </div>
    </main>
  );
}
