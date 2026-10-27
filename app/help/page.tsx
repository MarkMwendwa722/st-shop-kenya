import type { Metadata } from 'next';
import { InfoPage } from '@/components/info/info-page';

export const metadata: Metadata = {
  title: 'Help center',
};

export default function HelpRoute() {
  return <InfoPage kind="help" />;
}
