import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { products } from '@/lib/data/products';
import { ProductGrid } from '@/components/products/product-grid';
import { Hero } from './hero';
import { CategoryShowcase, TrustBanner, TrustPillars } from './home-sections';

export function HomePage() {
  const featured = products.filter((p) => p.isFeatured).slice(0, 4);
  return (
    <main className="container page-main home-main">
      <Hero />
      <TrustPillars />
      <CategoryShowcase />
      <section className="featured-strip">
        <div className="section-heading" style={{ marginTop: 0 }}>
          <div>
            <h2>Worth a closer look</h2>
            <p>A few locally stocked favourites to get you started.</p>
          </div>
          <Link className="text-link" href="/products">
            Explore all products <ArrowRight size={13} />
          </Link>
        </div>
        <ProductGrid items={featured} />
      </section>
      <TrustBanner />
      <section className="delivery-note">
        <ShieldCheck size={19} />
        <span>
          <strong>Shop with confidence.</strong> Nairobi CBD pickup, nationwide delivery and clear
          payment options including M-Pesa and pay on delivery.
        </span>
        <Link className="text-link" href="/help">
          How it works <ArrowRight size={13} />
        </Link>
      </section>
    </main>
  );
}
