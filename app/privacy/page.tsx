import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'Privacy policy',
};

export default function PrivacyRoute() {
  return <InfoPage kind="privacy" />;
}
