import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'About ST SHOP',
};

export default function AboutRoute() {
  return <InfoPage kind="about" />;
}
