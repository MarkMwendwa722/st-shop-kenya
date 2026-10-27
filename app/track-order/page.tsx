import type { Metadata } from 'next';
import { TrackOrderPage } from '@/components/shop/track-order-page';

export const metadata: Metadata = {
  title: 'Track your order',
};

export default function TrackOrderRoute() {
  return <TrackOrderPage />;
}
