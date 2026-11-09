'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  CarFront,
  Coffee,
  Home,
  MapPin,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
  Sofa,
  Sparkles,
  Sprout,
  Store,
  Tablet,
  Truck,
  Wrench,
} from 'lucide-react';
import { categories } from '@/lib/data/products';
import { useCatalog } from '@/components/layout/catalog-provider';

const pillars = [
  { icon: Truck, title: 'Delivery across Kenya', text: 'Trusted courier options to all 47 counties.' },
  { icon: RotateCcw, title: '7-day support promise', text: 'Clear returns guidance from our local team.' },
  { icon: MessageCircle, title: 'Real help on WhatsApp', text: 'Ask questions and request a product video.' },
  { icon: Store, title: 'Visit us in Nairobi CBD', text: 'New Al Noor Exhibition, 2nd Floor, Shop C10.' },
];

export function TrustPillars() {
  return (
    <div className="trust-row">
      {pillars.map(({ icon: Icon, title, text }) => (
        <div className="trust-item" key={title}>
          <div className="trust-icon">
            <Icon size={17} />
          </div>
          <div>
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategoryShowcase() {
  const products = useCatalog();
  const CategoryIcon: Record<string, typeof Bike> = {
    agriculture: Sprout,
    tools: Wrench,
    tablet: Tablet,
    auto: CarFront,
    bike: Bike,
    furniture: Sofa,
    appliance: Coffee,
    home: Home,
    care: Sparkles,
  };
  return (
    <section>
      <div className="section-heading">
        <div>
          <h2>Explore by popular categories</h2>
          <p>Hand-picked collections, ready for pickup or dispatch.</p>
        </div>
        <Link className="text-link" href="/products">
          View all categories <ArrowRight size={13} />
        </Link>
      </div>
      <div className="category-grid">
        {categories.slice(0, 8).map((category) => {
          const Icon = CategoryIcon[category.visual] || ShoppingBag;
          const count = products.filter((p) => p.categorySlug === category.slug).length;
          return (
            <Link
              className="category-card"
              key={category.slug}
              href={`/category/${category.slug}`}
              data-testid={`link-category-${category.slug}`}
            >
              <span className="category-art">
                <Icon size={24} strokeWidth={1.5} />
              </span>
              <strong>{category.short}</strong>
              <small>{count} useful finds</small>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function TrustBanner() {
  return (
    <section className="trust-banner">
      <div>
        <span className="eyebrow">Visit ST SHOP in Nairobi CBD</span>
        <h2>Want to see it before you buy?</h2>
        <p>
          Our team can walk you through products, help you compare options and arrange a convenient
          pickup or delivery.
        </p>
        <Link className="btn btn-primary" href="/contact">
          Plan a visit
        </Link>
      </div>
      <div className="store-card">
        <MapPin size={22} />
        <strong>New Al Noor Exhibition · Shop C10</strong>
        <span>2nd Floor, Nairobi CBD</span>
        <span>Open daily · 8:30 AM–6:30 PM</span>
        <Link className="text-link" href="/contact">
          Get directions <ArrowUpRight size={13} />
        </Link>
      </div>
    </section>
  );
}
