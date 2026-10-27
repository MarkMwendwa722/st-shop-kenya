'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronDown,
  Clock3,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  ShoppingCart,
  Tag,
  UserRound,
} from 'lucide-react';
import { categories } from '@/lib/data/products';
import { money, waLink } from '@/lib/utils';
import { useShop } from './shop-provider';

function TopBar() {
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <span className="topbar-location">
          <MapPin size={12} /> Accra Towers, 5th Floor, Shop B12 · Nairobi CBD
        </span>
        <span>
          <Clock3 size={12} /> Walk-ins welcome · 8:30 AM – 6:30 PM
        </span>
        <span className="topbar-links">
          <a href="tel:+254795974591">+254 795 974 591</a>
          <span> · </span>
          <Link href="/help">Help Center</Link>
          <span> · </span>
          <Link href="/contact">Contact</Link>
        </span>
      </div>
    </div>
  );
}

export function Header() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileCats, setMobileCats] = useState(false);
  const { count, subtotal } = useShop();
  const popular = ['Water Distillers', 'Fat Bikes 26', 'Modio 5G Tablets', 'Incubators 192 Eggs'];
  const search = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (searchCategory) params.set('category', searchCategory);
    router.push(`/search${params.toString() ? `?${params}` : ''}`);
  };
  return (
    <>
      <TopBar />
      <header className="main-header">
        <div className="container header-main">
          <button
            className="mobile-menu-button"
            aria-label="Open categories"
            data-testid="button-mobile-menu"
            onClick={() => setMobileCats((v) => !v)}
          >
            <Menu size={18} />
          </button>
          <Link className="brand" href="/" data-testid="link-home-logo">
            <span className="brand-mark">
              <ShoppingBag size={22} />
            </span>
            <span>
              <span className="brand-name">
                Zentora<span style={{ color: '#23b770' }}>.</span>
              </span>
              <span className="brand-sub">Everyday essentials · KE</span>
            </span>
          </Link>
          <div className="search-wrap">
            <form className="search-form" onSubmit={search} data-testid="form-header-search">
              <div className="search-input-wrap">
                <Search className="search-icon" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search water distillers, bikes, tablets..."
                  aria-label="Search products"
                  data-testid="input-search"
                />
              </div>
              <select
                aria-label="Search category"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="search-category-select"
              >
                <option value="">All finds</option>
                {categories.map((c) => (
                  <option value={c.slug} key={c.slug}>
                    {c.short}
                  </option>
                ))}
              </select>
              <button type="submit" data-testid="button-search">
                Search
              </button>
            </form>
            <div className="trending">
              <span>Trending:</span>
              {popular.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  data-testid={`link-search-${term.toLowerCase().replaceAll(' ', '-')}`}
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
          <div className="header-actions">
            <a
              className="header-action"
              href={waLink('Hello Zentora, I have a question about your products.')}
              target="_blank"
              rel="noreferrer"
              data-testid="link-whatsapp-sales"
            >
              <span className="action-icon" style={{ color: '#138b55', background: '#e7f8ef' }}>
                <MessageCircle size={17} />
              </span>
              <span className="action-caption">Chat with sales</span>
            </a>
            <Link href="/account" className="header-action" data-testid="link-account">
              <span className="action-icon">
                <UserRound size={17} />
              </span>
              <span className="action-caption">My account</span>
            </Link>
            <Link href="/cart" className="header-action cart-action" data-testid="link-cart">
              <span className="action-icon">
                <ShoppingCart size={19} />
                <span className="count-dot" data-testid="text-cart-count">
                  {count}
                </span>
              </span>
              <span className="cart-total-label">
                <small style={{ display: 'block', fontSize: 8, color: '#bdcad4' }}>CART TOTAL</small>
                {money(subtotal)}
              </span>
            </Link>
          </div>
        </div>
        <nav className="category-nav" aria-label="Category navigation">
          <div className="container nav-inner">
            <button
              className="nav-button all-categories"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              data-testid="button-all-categories"
            >
              <Menu size={14} /> All categories <ChevronDown size={12} />
            </button>
            <Link href="/">Home</Link>
            <Link href="/products">Shop all</Link>
            <Link href="/category/agriculture">Agriculture</Link>
            <Link href="/category/air-compressors">Tools</Link>
            <Link href="/category/android-tablets">Android tablets</Link>
            <Link href="/category/automotive">Automotive</Link>
            <Link href="/category/bicycles-sports">Bicycles</Link>
            <Link href="/category/study-office">Office & furniture</Link>
            <Link className="deals-nav" href="/deals">
              <Tag size={12} /> Deals & offers
            </Link>
          </div>
          {menuOpen && (
            <div className="category-menu">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {category.name}
                  <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>
          )}
        </nav>
        {mobileCats && (
          <div className="mobile-category-row">
            {categories.slice(0, 6).map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setMobileCats(false)}>
                {c.short}
              </Link>
            ))}
            <Link href="/products">All products</Link>
          </div>
        )}
      </header>
    </>
  );
}
