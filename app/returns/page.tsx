import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'Returns & refunds',
};

export default function ReturnsRoute() {
  return <InfoPage kind="returns" />;
}
