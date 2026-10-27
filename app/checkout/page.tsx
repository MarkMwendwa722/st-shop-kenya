import type { Metadata } from 'next';
import { CheckoutPage } from '@/components/shop/checkout-page';

export const metadata: Metadata = {
  title: 'Checkout',
};

export default function CheckoutRoute() {
  return <CheckoutPage />;
}
