import type { Metadata } from 'next';
import { OrderDetailPage } from '@/components/shop/orders';

export const metadata: Metadata = {
  title: 'Order details',
};

export default async function OrderDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailPage id={id} />;
}
