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

export type OrderItem = {
  productId: string;
  name: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  customer: string;
  phone: string;
  email: string;
  delivery: string;
  county: string;
  town: string;
  address: string;
  payment: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: string;
};

export const visuals: { value: Visual; label: string }[] = [
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'tools', label: 'Tools' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'auto', label: 'Automotive' },
  { value: 'bike', label: 'Bike' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'appliance', label: 'Appliance' },
  { value: 'home', label: 'Home' },
  { value: 'care', label: 'Personal care' },
];

export const orderStatuses = [
  'Order placed',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];
