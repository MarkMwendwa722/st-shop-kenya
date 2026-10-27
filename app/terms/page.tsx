import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'Terms & conditions',
};

export default function TermsRoute() {
  return <InfoPage kind="terms" />;
}
