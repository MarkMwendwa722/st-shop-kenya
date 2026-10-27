import type { Metadata } from 'next';
import { OrdersPage } from '@/components/shop/orders';

export const metadata: Metadata = {
  title: 'Order history',
};

export default function OrdersRoute() {
  return <OrdersPage />;
}
