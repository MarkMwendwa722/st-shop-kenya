'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import type { Order, Product } from '@/lib/types';
import { useAdminKey } from './shell';

function when(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });
}

export function Dashboard() {
  const key = useAdminKey();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!key) return;
    Promise.all([api<Product[]>('/products', key), api<Order[]>('/orders', key)])
      .then(([productRows, orderRows]) => {
        setProducts(productRows);
        setOrders(orderRows);
        setError('');
      })
      .catch((reason: Error) => setError(reason.message));
  }, [key]);

  const lowStock = products.filter((product) => product.stockQuantity <= 5);
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const openOrders = orders.filter((order) => order.status !== 'Delivered' && order.status !== 'Cancelled');

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>A quick look at the catalogue and the orders coming in.</p>
        </div>
      </div>
      {error ? <div className="banner">{error}</div> : null}
      <div className="stats">
        <article className="stat">
          <span>Products</span>
          <strong>{products.length}</strong>
        </article>
        <article className="stat">
          <span>Low stock</span>
          <strong>{lowStock.length}</strong>
        </article>
        <article className="stat">
          <span>Open orders</span>
          <strong>{openOrders.length}</strong>
        </article>
        <article className="stat">
          <span>Order value</span>
          <strong>{money(revenue)}</strong>
        </article>
      </div>
      <div className="layout">
        <section className="panel">
          <div className="panel-head">
            <h2>Latest orders</h2>
            <Link href="/orders">View orders</Link>
          </div>
          {orders.length ? (
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.id}</strong>
                      <span>{when(order.createdAt)}</span>
                    </td>
                    <td>{order.customer}</td>
                    <td>{money(order.total)}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty">No orders yet. They appear here after a shopper checks out.</p>
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Low stock</h2>
            <Link href="/products">View products</Link>
          </div>
          {lowStock.length ? (
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.slice(0, 6).map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                      <span>{product.category}</span>
                    </td>
                    <td>{product.stockQuantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty">Nothing is down to five units or fewer.</p>
          )}
        </section>
      </div>
    </>
  );
}
