import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone, Truck } from 'lucide-react';
import { waLink } from '@/lib/utils';

export type InfoKind = 'about' | 'contact' | 'help' | 'returns' | 'terms' | 'privacy';

const infoContent: Record<
  InfoKind,
  { title: string; tag: string; body: string[]; points: string[] }
> = {
  about: {
    title: 'Everyday finds, with a local team behind them.',
    tag: 'About ST SHOP',
    body: [
      'ST SHOP is a Nairobi CBD-based Kenyan retailer for practical products that make everyday life, work and small businesses easier.',
      'Our shelves bring together appliances, agriculture and incubator equipment, bikes, tablets, tools and home goods. We focus on clear product information, friendly help and convenient ways to shop.',
    ],
    points: [
      'Visit us at Accra Towers, 5th Floor, Shop B12',
      'Pick up in Nairobi CBD or arrange countrywide delivery',
      'Talk to our team before ordering via WhatsApp',
    ],
  },
  contact: {
    title: 'Talk to a real person.',
    tag: 'Contact ST SHOP',
    body: [
      'Questions about stock, delivery or choosing the right product? Our Nairobi team is happy to help.',
    ],
    points: [
      'Phone: +254 795 974 591',
      'Accra Towers, 5th Floor, Shop B12, Nairobi CBD',
      'Walk-ins welcome · 8:30 AM–6:30 PM',
    ],
  },
  help: {
    title: 'A little help goes a long way.',
    tag: 'Help center',
    body: [
      'We want shopping with ST SHOP to feel straightforward. Here are the basics for local pickup, delivery and placing an order.',
    ],
    points: [
      'Order through the website demo or message our team on WhatsApp',
      'Choose Nairobi delivery, countrywide courier or CBD pickup at checkout',
      'Payment preferences are discussed and confirmed directly with ST SHOP',
      'Use Track order for a sample frontend tracking timeline',
    ],
  },
  returns: {
    title: 'A clear, fair returns process.',
    tag: 'Returns & refunds',
    body: [
      'If something is not right, contact our team within 7 days of receiving your item. We will help review the issue and explain the available options.',
    ],
    points: [
      'Keep your proof of purchase and original packaging where possible',
      'Items should be returned in good condition unless faulty',
      'Refunds or replacements depend on the product and assessment',
      'This demo page does not submit real return requests',
    ],
  },
  terms: {
    title: 'Straightforward terms for shopping.',
    tag: 'Terms & conditions',
    body: [
      'These terms describe the intended use of the ST SHOP demo storefront. All products and order data are examples for demonstration.',
    ],
    points: [
      'Prices and availability shown are mock data and may change',
      'Checkout does not process payments or create a real order with the retailer',
      'Product information is a demonstration and should be confirmed before purchase',
      'Use the site lawfully and do not rely on demo order or delivery statuses',
    ],
  },
  privacy: {
    title: 'Your details stay in this demo browser.',
    tag: 'Privacy policy',
    body: [
      'This frontend demo stores cart, wishlist and placed demo order information in local browser storage so shopping flows can be explored.',
    ],
    points: [
      'No backend account, payment processing or authentication is connected',
      'Demo order and contact details remain on the device/browser',
      'Clear browser storage to remove this demo information',
      'Do not enter sensitive or real payment information',
    ],
  },
};

export function InfoPage({ kind }: { kind: InfoKind }) {
  const info = infoContent[kind];
  return (
    <main className="container page-main">
      <article className="info-page">
        <span
          className="eyebrow"
          style={{ background: '#edf5f9', color: '#1b638c', border: 'none' }}
        >
          {info.tag}
        </span>
        <h1>{info.title}</h1>
        {info.body.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <ul>
          {info.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        {kind === 'contact' && (
          <div className="contact-actions">
            <a
              className="btn btn-green"
              href={waLink('Hello ST SHOP, I have a question.')}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={15} /> WhatsApp the team
            </a>
            <a className="btn btn-soft" href="tel:+254795974591">
              <Phone size={15} /> Call us
            </a>
            <Link className="btn btn-soft" href="/track-order">
              <Truck size={15} /> Track an order
            </Link>
          </div>
        )}
        {kind === 'help' && (
          <div className="help-links">
            <Link href="/track-order">
              Track an order <ArrowRight size={13} />
            </Link>
            <Link href="/returns">
              Returns and refunds <ArrowRight size={13} />
            </Link>
            <Link href="/contact">
              Contact support <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </article>
    </main>
  );
}
