import type { Metadata, Viewport } from 'next';
import { Fraunces, Instrument_Sans } from 'next/font/google';
import './globals.css';
import { CatalogProvider } from '@/components/layout/catalog-provider';
import { ShopProvider } from '@/components/layout/shop-provider';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FloatingContact } from '@/components/layout/floating-contact';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans-face',
  display: 'swap',
});

const display = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-display-face',
  display: 'swap',
});

const description =
  'ST SHOP is a Nairobi CBD retailer for practical everyday finds — appliances, agriculture equipment, bikes, tablets and home goods, with pickup and countrywide delivery.';

export const metadata: Metadata = {
  title: {
    default: 'ST SHOP Kenya | Everyday finds',
    template: '%s — ST SHOP Kenya',
  },
  description,
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.png' },
  openGraph: {
    title: 'ST SHOP',
    description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ST SHOP',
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
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>
        <CatalogProvider>
          <ShopProvider>
            <div className="site-shell">
              <Header />
              {children}
              <Footer />
              <FloatingContact />
            </div>
          </ShopProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
