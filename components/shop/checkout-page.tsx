'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useShop, type Order } from '@/components/layout/shop-provider';
import { Field } from './field';
import { CartSummary } from './cart-page';

export function CheckoutPage() {
  const shop = useShop();
  const [confirmed, setConfirmed] = useState<Order | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const newOrder: Order = {
      id: `ZT-${Math.floor(23000 + Math.random() * 70000)}`,
      customer: String(form.get('name')),
      phone: String(form.get('phone')),
      total: shop.total,
      date: new Date().toLocaleDateString('en-KE'),
      status: 'Order placed',
      items: [...shop.cart],
    };
    shop.addOrder(newOrder);
    setConfirmed(newOrder);
    shop.clear();
  };
  if (confirmed)
    return (
      <main className="container page-main">
        <div className="info-page">
          <div className="confirm-box">
            <CheckCircle2 size={25} />
            <h1 style={{ fontSize: 25, marginTop: 12 }}>Your demo order is noted.</h1>
            <p>
              Order reference <strong>{confirmed.id}</strong>. No payment has been taken. Zentora
              would contact you on {confirmed.phone} to confirm availability and delivery.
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
              <small style={{ color: '#7a8996' }}>No payment is collected by this demo checkout.</small>
            </div>
          </div>
          <button className="btn btn-blue" style={{ marginTop: 18 }} type="submit" data-testid="button-place-demo-order">
            Place demo order <ArrowRight size={14} />
          </button>
        </section>
        <CartSummary checkoutLink={false} />
      </form>
    </main>
  );
}
