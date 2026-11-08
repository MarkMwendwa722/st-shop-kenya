'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useCatalog } from '@/components/layout/catalog-provider';

const CART_KEY = 'st-shop-cart-v1';
const WISH_KEY = 'st-shop-wishlist-v1';
const ORDERS_KEY = 'st-shop-orders-v1';

export type CartRow = { productId: string; quantity: number };
export type Order = {
  id: string;
  customer: string;
  phone: string;
  total: number;
  date: string;
  status: string;
  items: CartRow[];
};

type ShopContextType = {
  cart: CartRow[];
  wishlist: string[];
  add: (id: string, quantity?: number) => void;
  remove: (id: string) => void;
  qty: (id: string, quantity: number) => void;
  clear: () => void;
  toggleWish: (id: string) => void;
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  orders: Order[];
  addOrder: (order: Order) => void;
  hydrated: boolean;
};

const ShopContext = createContext<ShopContextType | null>(null);

const readStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode, quota) — keep the session in memory.
  }
};

export function ShopProvider({ children }: { children: ReactNode }) {
  const catalog = useCatalog();
  const [cart, setCart] = useState<CartRow[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(readStorage(CART_KEY, []));
    setWishlist(readStorage(WISH_KEY, []));
    setOrders(readStorage(ORDERS_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeStorage(CART_KEY, cart);
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) writeStorage(WISH_KEY, wishlist);
  }, [wishlist, hydrated]);
  useEffect(() => {
    if (hydrated) writeStorage(ORDERS_KEY, orders);
  }, [orders, hydrated]);

  const add = (id: string, quantity = 1) =>
    setCart((old) => {
      const found = old.find((row) => row.productId === id);
      return found
        ? old.map((row) =>
            row.productId === id ? { ...row, quantity: row.quantity + quantity } : row,
          )
        : [...old, { productId: id, quantity }];
    });
  const remove = (id: string) =>
    setCart((old) => old.filter((row) => row.productId !== id));
  const qty = (id: string, quantity: number) => {
    if (quantity <= 0) {
      remove(id);
      return;
    }
    setCart((old) =>
      old.map((row) => (row.productId === id ? { ...row, quantity } : row)),
    );
  };
  const toggleWish = (id: string) =>
    setWishlist((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
    );
  const count = cart.reduce((sum, row) => sum + row.quantity, 0);
  const subtotal = cart.reduce(
    (sum, row) =>
      sum + (catalog.find((p) => p.id === row.productId)?.price || 0) * row.quantity,
    0,
  );
  const delivery = subtotal === 0 || subtotal >= 25000 ? 0 : 350;
  const value = {
    cart,
    wishlist,
    add,
    remove,
    qty,
    clear: () => setCart([]),
    toggleWish,
    count,
    subtotal,
    delivery,
    total: subtotal + delivery,
    orders,
    addOrder: (order: Order) => setOrders((old) => [order, ...old]),
    hydrated,
  };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error('ShopProvider missing');
  return value;
}
