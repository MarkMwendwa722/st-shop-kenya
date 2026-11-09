'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronDown,
  Clock3,
  MapPin,
  Menu,
  MessageCircle,
  Search,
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
          <MapPin size={12} /> New Al Noor Exhibition, 2nd Floor, Shop C10 · Nairobi CBD
        </span>
        <span>
          <Clock3 size={12} /> Walk-ins welcome · 8:30 AM – 6:30 PM
        </span>
        <span className="topbar-links">
          <a href="tel:+254790859923">+254 790 859 923</a>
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
  const pathname = usePathname();
  const current = (href: string) => {
    const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
    return active ? 'nav-current' : undefined;
  };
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
            <img src="/logo.png" alt="ST SHOP KE" className="brand-logo" width={1014} height={384} />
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
              className="header-action wa-action"
              href={waLink('Hello ST SHOP, I have a question about your products.')}
              target="_blank"
              rel="noreferrer"
              data-testid="link-whatsapp-sales"
            >
              <span className="action-icon">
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
                <small>Cart</small>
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
              <Menu size={14} /> Categories <ChevronDown size={12} />
            </button>
            <div className="nav-links">
              <Link className={current('/')} href="/">
                Home
              </Link>
              <Link className={current('/products')} href="/products">
                Shop
              </Link>
              <Link className={current('/category/agriculture')} href="/category/agriculture">
                Agriculture
              </Link>
              <Link className={current('/category/air-compressors')} href="/category/air-compressors">
                Tools
              </Link>
              <Link className={current('/category/android-tablets')} href="/category/android-tablets">
                Tablets
              </Link>
              <Link className={current('/category/automotive')} href="/category/automotive">
                Automotive
              </Link>
              <Link className={current('/category/bicycles')} href="/category/bicycles">
                Bikes
              </Link>
              <Link className={current('/category/home-and-living')} href="/category/home-and-living">
                Home
              </Link>
            </div>
            <Link className={`deals-nav ${current('/deals') ?? ''}`} href="/deals">
              <Tag size={12} /> Deals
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
