import type { Product } from './data/products';

export const money = (amount: number) => `KES ${amount.toLocaleString('en-KE')}`;

export const waLink = (message: string) =>
  `https://wa.me/254795974591?text=${encodeURIComponent(message)}`;

export const productWa = (product: Product, quantity = 1) =>
  waLink(
    `Hello ST SHOP, I want to order ${product.name}${quantity > 1 ? ` (quantity ${quantity})` : ''}.`,
  );

export type SearchParamsInput = Record<string, string | string[] | undefined>;

export function toURLSearchParams(searchParams: SearchParamsInput): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, item);
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  return params;
}
