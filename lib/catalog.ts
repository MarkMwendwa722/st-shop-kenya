import { products as seed, type Product } from '@/lib/data/products';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (res.ok) return (await res.json()) as Product;
    if (res.status === 404) return null;
  } catch {
    // The API is not running, so the bundled catalogue keeps the page available.
  }
  return seed.find((product) => product.slug === slug) ?? null;
}
