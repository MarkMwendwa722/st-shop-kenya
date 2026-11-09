import catalog from './catalog.json' with { type: 'json' };

export type Visual =
  | 'bike'
  | 'appliance'
  | 'agriculture'
  | 'tablet'
  | 'tools'
  | 'furniture'
  | 'home'
  | 'auto'
  | 'care';

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  shortDescription: string;
  stockQuantity: number;
  badge?: string;
  features: string[];
  specifications: Record<string, string>;
  keywords: string[];
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  isDeal?: boolean;
  visual: Visual;
  image?: string;
};

export type Category = {
  name: string;
  short: string;
  slug: string;
  visual: Visual;
};

export const categories = catalog.categories as Category[];
export const products = catalog.products as unknown as Product[];
