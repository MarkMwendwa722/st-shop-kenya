import type { Product } from '@/lib/data/products';

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

type ProductCache = {
  list?: CacheEntry<Product[]>;
};

const LIST_TTL_MS = 60_000;

const globalForCache = globalThis as typeof globalThis & { __stShopProductCache?: ProductCache };
const cache: ProductCache = globalForCache.__stShopProductCache ?? {};
globalForCache.__stShopProductCache = cache;

export function getCachedProductList() {
  const entry = cache.list;
  if (!entry || entry.expiresAt <= Date.now()) return null;
  return entry.value;
}

export function setCachedProductList(products: Product[]) {
  cache.list = { value: products, expiresAt: Date.now() + LIST_TTL_MS };
}

export function invalidateProductCache() {
  cache.list = undefined;
}
