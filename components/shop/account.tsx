'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ClipboardList,
  Heart,
  LockKeyhole,
  ShoppingCart,
  UserRound,
} from 'lucide-react';
import { useShop } from '@/components/layout/shop-provider';

export function AccountNav() {
  return (
    <nav className="account-nav" aria-label="Account navigation">
      <Link href="/account">
        <UserRound size={14} /> Overview
      </Link>
      <Link href="/account/orders">
        <ClipboardList size={14} /> Orders
      </Link>
      <Link href="/account/wishlist">
        <Heart size={14} /> Wishlist
      </Link>
      <Link href="/account/login">
        <LockKeyhole size={14} /> Sign in
      </Link>
    </nav>
  );
}

export function AccountPage() {
  const shop = useShop();
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h1 style={{ fontSize: 27, margin: 0 }}>Your Zentora account</h1>
          <p>Demo account tools to keep your shopping organised.</p>
        </div>
      </div>
      <div className="account-layout">
        <AccountNav />
        <section className="form-card">
          <h2 style={{ marginTop: 0, fontSize: 17 }}>Welcome to your account</h2>
          <p style={{ fontSize: 11, color: '#71808d', lineHeight: 1.8 }}>
            Your cart, wishlist and demo order history are saved in this browser. No account sign-in
            is connected to a backend.
          </p>
          <div className="account-tiles">
            <Link href="/account/orders">
              <ClipboardList />
              <strong>Orders</strong>
              <span>{shop.orders.length} demo orders</span>
            </Link>
            <Link href="/account/wishlist">
              <Heart />
              <strong>Wishlist</strong>
              <span>{shop.wishlist.length} saved finds</span>
            </Link>
            <Link href="/cart">
              <ShoppingCart />
              <strong>Cart</strong>
              <span>{shop.count} items</span>
            </Link>
          </div>
          <div className="hero-buttons">
            <Link className="btn btn-blue" href="/account/login">
              Sign in demo <ArrowRight size={14} />
            </Link>
            <Link className="btn btn-soft" href="/account/register">
              Create an account
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
