import type { Metadata } from 'next';
import { CartPage } from '@/components/shop/cart-page';

export const metadata: Metadata = {
  title: 'Shopping cart',
};

export default function CartRoute() {
  return <CartPage />;
}
