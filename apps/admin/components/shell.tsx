'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { LayoutDashboard, LogOut, Menu, Package, ShoppingBag, Store, X } from 'lucide-react';
import { STORE_URL } from '@/lib/api';
import { clearSession, readSession } from '@/lib/session';

const KeyContext = createContext('');

export function useAdminKey() {
  return useContext(KeyContext);
}

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/orders', label: 'Orders', icon: ShoppingBag },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [key, setKey] = useState('');
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(window.matchMedia('(min-width: 960px)').matches);
  }, []);

  useEffect(() => {
    setKey(readSession());
    setReady(true);
  }, [pathname]);

  useEffect(() => {
    if (!ready || pathname === '/login' || key) return;
    router.replace('/login');
  }, [ready, pathname, key, router]);

  useEffect(() => {
    if (window.matchMedia('(max-width: 959px)').matches) setOpen(false);
  }, [pathname]);

  if (!ready) return null;
  if (pathname === '/login') return <>{children}</>;
  if (!key) return null;

  const signOut = () => {
    clearSession();
    setKey('');
    router.replace('/login');
  };

  const current = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <KeyContext.Provider value={key}>
      <div className="app">
        <header className="topbar">
          <button
            className="ghost icon-btn"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <strong>ST SHOP Admin</strong>
          <a className="text-button" href={STORE_URL}>
            <Store size={15} /> Storefront
          </a>
          <button className="ghost" type="button" onClick={signOut}>
            <LogOut size={15} /> Sign out
          </button>
        </header>
        <div className="app-body">
          {open ? (
            <button className="backdrop" type="button" aria-label="Close menu" onClick={() => setOpen(false)} />
          ) : null}
          <aside className={open ? 'drawer open' : 'drawer'}>
            <img className="brand-logo" src="/logo.png" alt="ST SHOP KE" width={1014} height={384} />
            <nav>
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <Link key={link.href} className={current(link.href) ? 'current' : ''} href={link.href}>
                    <Icon size={16} />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
          <div className="workspace">{children}</div>
        </div>
      </div>
    </KeyContext.Provider>
  );
}
