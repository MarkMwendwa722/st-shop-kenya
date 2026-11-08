'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useShop, type Order } from '@/components/layout/shop-provider';
import { API_URL } from '@/lib/catalog';
import { Field } from './field';
import { CartSummary } from './cart-page';

type PlacedOrder = {
  id: string;
  customer: string;
  phone: string;
  total: number;
  status: string;
  createdAt: string;
  items: { productId: string; quantity: number }[];
};

export function CheckoutPage() {
  const shop = useShop();
  const [confirmed, setConfirmed] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError('');
    setPending(true);
    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: form.get('name'),
          phone: form.get('phone'),
          email: form.get('email'),
          delivery: form.get('delivery'),
          county: form.get('county'),
          town: form.get('town'),
          address: form.get('address'),
          payment: form.get('payment'),
          items: shop.cart,
        }),
      });
      const saved = (await res.json()) as PlacedOrder & { error?: string };
      if (!res.ok) throw new Error(saved.error || 'The order could not be recorded');
      const newOrder: Order = {
        id: saved.id,
        customer: saved.customer,
        phone: saved.phone,
        total: saved.total,
        date: new Date(saved.createdAt).toLocaleDateString('en-KE'),
        status: saved.status,
        items: saved.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      };
      shop.addOrder(newOrder);
      setConfirmed(newOrder);
      shop.clear();
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'The order could not be recorded';
      setError(
        message === 'Failed to fetch'
          ? 'The shop service is not running. Start it with pnpm dev:api and try again.'
          : message,
      );
    } finally {
      setPending(false);
    }
  };
  if (confirmed)
    return (
      <main className="container page-main">
        <div className="info-page">
          <div className="confirm-box">
            <CheckCircle2 size={25} />
            <h1 style={{ fontSize: 25, marginTop: 12 }}>Your order is recorded.</h1>
            <p>
              Order reference <strong>{confirmed.id}</strong>. Payment is arranged with you after
              this — nothing has been charged. ST SHOP will contact you on {confirmed.phone} to
              confirm availability and delivery.
            </p>
            <Link className="btn btn-blue" href={`/account/orders/${confirmed.id}`}>
              View order details <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </main>
    );
  if (!shop.hydrated) return <main className="container page-main" />;
  if (!shop.cart.length)
    return (
      <main className="container page-main">
        <div className="empty-state">
          <ShoppingBag size={35} />
          <h2>Your cart is empty</h2>
          <p>Add items before starting checkout.</p>
          <Link className="btn btn-blue" href="/products">
            Browse products
          </Link>
        </div>
      </main>
    );
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h1 style={{ fontSize: 28, margin: 0 }}>Checkout</h1>
          <p>Share your details and choose how you’d like to receive your order.</p>
        </div>
      </div>
      <form className="checkout-layout" onSubmit={submit}>
        <section className="form-card">
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Contact details</h2>
          <div className="form-grid">
            <Field label="Full name" name="name" required placeholder="Your name" />
            <Field
              label="Phone number"
              name="phone"
              required
              pattern="^[+]?[0-9\s-]{9,15}$"
              placeholder="+254 7xx xxx xxx"
            />
            <Field
              label="Email address"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
            />
            <div className="field full">
              <label>How should we get it to you?</label>
              <div className="radio-row">
                <label className="radio-card">
                  <input type="radio" name="delivery" value="nairobi" defaultChecked /> Nairobi
                  delivery
                </label>
                <label className="radio-card">
                  <input type="radio" name="delivery" value="countrywide" /> Countrywide courier
                </label>
                <label className="radio-card">
                  <input type="radio" name="delivery" value="pickup" /> CBD pickup
                </label>
              </div>
            </div>
            <Field label="County" name="county" required placeholder="e.g. Nairobi" />
            <Field label="Town / area" name="town" required placeholder="e.g. Westlands" />
            <Field
              label="Delivery address or pickup notes"
              name="address"
              required
              placeholder="Street, building or pickup preference"
              full
            />
            <div className="field full">
              <label>Payment preference (demo only)</label>
              <div className="radio-row">
                <label className="radio-card">
                  <input type="radio" name="payment" value="cod" defaultChecked /> Pay on delivery
                </label>
                <label className="radio-card">
                  <input type="radio" name="payment" value="mpesa" /> M-Pesa on confirmation
                </label>
              </div>
              <small>Payment is arranged after the order is recorded. This checkout does not charge a card.</small>
            </div>
          </div>
          {error ? <p style={{ color: '#9f1239', margin: '14px 0 0' }}>{error}</p> : null}
          <button className="btn btn-blue" style={{ marginTop: 18 }} type="submit" disabled={pending} data-testid="button-place-demo-order">
            {pending ? 'Recording order…' : 'Place order'} <ArrowRight size={14} />
          </button>
        </section>
        <CartSummary checkoutLink={false} />
      </form>
    </main>
  );
}
