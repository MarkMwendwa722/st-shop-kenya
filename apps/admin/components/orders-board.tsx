'use client';

import { useEffect, useState } from 'react';
import { api, money } from '@/lib/api';
import { orderStatuses, type Order } from '@/lib/types';
import { useAdminKey } from './shell';

const deliveryLabel: Record<string, string> = {
  nairobi: 'Nairobi delivery',
  countrywide: 'Countrywide courier',
  pickup: 'CBD pickup',
};

const paymentLabel: Record<string, string> = {
  cod: 'Pay on delivery',
  mpesa: 'M-Pesa on confirmation',
};

function when(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });
}

export function OrdersBoard() {
  const key = useAdminKey();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    api<Order[]>('/orders', key)
      .then((rows) => {
        setOrders(rows);
        setError('');
        setSelected((current) => current ?? rows[0]?.id ?? null);
      })
      .catch((reason: Error) => setError(reason.message));
  };

  useEffect(() => {
    load();
  }, [key]);

  const order = orders.find((item) => item.id === selected) ?? null;

  const updateStatus = async (status: string) => {
    if (!order) return;
    setSaving(true);
    setError('');
    try {
      const saved = await api<Order>(`/orders/${order.id}`, key, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((current) => current.map((item) => (item.id === saved.id ? saved : item)));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not update the order');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Orders</h1>
          <p>
            {orders.length === 1 ? '1 order' : `${orders.length} orders`} recorded from checkout.
          </p>
        </div>
      </div>
      {error ? <div className="banner">{error}</div> : null}
      <div className="layout">
        <section className="panel">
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
                {orders.map((item) => (
                  <tr
                    key={item.id}
                    className={item.id === selected ? 'selected' : ''}
                    onClick={() => setSelected(item.id)}
                  >
                    <td>
                      <strong>{item.id}</strong>
                      <span>{when(item.createdAt)}</span>
                    </td>
                    <td>
                      <strong>{item.customer}</strong>
                      <span>{item.phone}</span>
                    </td>
                    <td>{money(item.total)}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty">No orders yet. They appear here after a shopper checks out.</p>
          )}
        </section>
        <section className="panel panel-pad">
          {order ? (
            <div className="detail">
              <div>
                <h2>{order.id}</h2>
                <p className="muted">{when(order.createdAt)}</p>
              </div>
              <div className="status-row">
                <select
                  aria-label="Order status"
                  value={order.status}
                  disabled={saving}
                  onChange={(event) => void updateStatus(event.target.value)}
                >
                  {orderStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <dl className="meta">
                <div>
                  <dt>Customer</dt>
                  <dd>{order.customer}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{order.phone}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{order.email || '—'}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>{deliveryLabel[order.delivery] ?? order.delivery}</dd>
                </div>
                <div>
                  <dt>County</dt>
                  <dd>{order.county || '—'}</dd>
                </div>
                <div>
                  <dt>Town</dt>
                  <dd>{order.town || '—'}</dd>
                </div>
                <div>
                  <dt>Address</dt>
                  <dd>{order.address || '—'}</dd>
                </div>
                <div>
                  <dt>Payment</dt>
                  <dd>{paymentLabel[order.payment] ?? order.payment}</dd>
                </div>
              </dl>
              <div>
                {order.items.map((item) => (
                  <div className="line" key={`${item.productId}-${item.name}`}>
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span>{money(item.price * item.quantity)}</span>
                  </div>
                ))}
                <div className="totals">
                  <div className="line">
                    <span>Subtotal</span>
                    <span>{money(order.subtotal)}</span>
                  </div>
                  <div className="line">
                    <span>Delivery</span>
                    <span>{order.deliveryFee === 0 ? 'Free' : money(order.deliveryFee)}</span>
                  </div>
                  <div className="line">
                    <strong>Total</strong>
                    <strong>{money(order.total)}</strong>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="empty">Select an order to see the customer, items and status.</p>
          )}
        </section>
      </div>
    </>
  );
}
