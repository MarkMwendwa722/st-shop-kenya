import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'Contact',
};

export default function ContactRoute() {
  return <InfoPage kind="contact" />;
}
