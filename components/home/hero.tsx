import Link from 'next/link';
import { waLink } from '@/lib/utils';

export function Hero() {
  return (
    <section className="hero-layout" data-testid="section-hero">
      <div className="hero-copy">
        <p className="eyebrow">Nairobi CBD</p>
        <h1>Everyday finds, kept simple.</h1>
        <p>
          Appliances, tools, bikes and home goods. Pick up at New Al Noor Exhibition, or have them
          sent across Kenya.
        </p>
        <div className="hero-buttons">
          <Link className="btn btn-primary" href="/products" data-testid="link-hero-explore">
            Shop all
          </Link>
          <a
            className="btn btn-light"
            href={waLink('Hello ST SHOP, I am interested in your current stock.')}
            target="_blank"
            rel="noreferrer"
            data-testid="link-hero-whatsapp"
          >
            WhatsApp
          </a>
        </div>
      </div>
      <div className="hero-aside">
        <Link className="promo-card" href="/new-arrivals" data-testid="link-promo-new">
          <span className="promo-tag">New</span>
          <h3>New arrivals</h3>
          <p>Just stocked in Nairobi.</p>
        </Link>
        <Link className="promo-card" href="/best-sellers" data-testid="link-promo-best">
          <span className="promo-tag">Popular</span>
          <h3>Best sellers</h3>
          <p>The pieces people come back for.</p>
        </Link>
        <Link className="promo-card" href="/deals">
          <span className="promo-tag">Offers</span>
          <h3>Current deals</h3>
          <p>Lower prices on what is in stock.</p>
        </Link>
      </div>
    </section>
  );
}
