'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { products as seed, type Product } from '@/lib/data/products';
import { API_URL } from '@/lib/catalog';

const CatalogContext = createContext<Product[]>(seed);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>(seed);
  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('catalogue unavailable'))))
      .then((rows: Product[]) => setItems(rows))
      .catch(() => {});
  }, []);
  return <CatalogContext.Provider value={items}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  return useContext(CatalogContext);
}
