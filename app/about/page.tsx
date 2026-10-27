import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'About Zentora',
};

export default function AboutRoute() {
  return <InfoPage kind="about" />;
}
