import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ShopProvider } from '@/components/layout/shop-provider';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FloatingContact } from '@/components/layout/floating-contact';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const description =
  'Zentora is a Nairobi CBD retailer for practical everyday finds — appliances, agriculture equipment, bikes, tablets and home goods, with pickup and countrywide delivery.';

export const metadata: Metadata = {
  title: {
    default: 'Zentora Kenya | Everyday finds',
    template: '%s — Zentora Kenya',
  },
  description,
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Zentora Store',
    description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zentora Store',
    description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <ShopProvider>
          <div className="site-shell">
            <Header />
            {children}
            <Footer />
            <FloatingContact />
          </div>
        </ShopProvider>
      </body>
    </html>
  );
}
