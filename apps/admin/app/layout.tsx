import type { Metadata } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { AdminShell } from '@/components/shell';
import './globals.css';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans-face',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ST SHOP Admin',
  description: 'Manage ST SHOP products and orders.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
