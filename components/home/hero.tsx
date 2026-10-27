'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { products } from '@/lib/data/products';
import { waLink } from '@/lib/utils';
import { ProductArtwork } from '@/components/products/product-artwork';

export function Hero() {
  const [slide, setSlide] = useState(0);
  const slides = [
    {
      tag: 'Direct Nairobi importers & distributors',
      title: 'More finds. More possibilities.',
      text: 'From practical home upgrades to poultry equipment and bikes. Pick up in Nairobi CBD or get reliable delivery across Kenya.',
      product: products[0],
      cta: 'Explore our picks',
    },
    {
      tag: 'Made for your next big idea',
      title: 'Good tools make light work.',
      text: 'Get the equipment you need for home projects, your workshop or a growing farm — with real help before you order.',
      product: products[2],
      cta: 'Shop agriculture',
    },
    {
      tag: 'Everyday tech, made accessible',
      title: 'Your next upgrade is closer.',
      text: 'Discover tablets, appliances and useful home essentials, backed by a local team and clear delivery options.',
      product: products[3],
      cta: 'Browse new arrivals',
    },
  ];
  const current = slides[slide];
  const advance = (direction: number) =>
    setSlide((index) => (index + direction + slides.length) % slides.length);
  return (
    <section className="hero-layout" data-testid="section-hero">
      <div className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#78dda4' }} />{' '}
            {current.tag}
          </span>
          <h1>{current.title}</h1>
          <p>{current.text}</p>
          <div className="hero-buttons">
            <Link
              className="btn btn-primary"
              href={slide === 1 ? '/category/agriculture' : slide === 2 ? '/new-arrivals' : '/products'}
              data-testid="link-hero-explore"
            >
              {current.cta}
              <ArrowRight size={15} />
            </Link>
            <a
              className="btn btn-light"
              href={waLink('Hello ST SHOP, I am interested in your current stock.')}
              target="_blank"
              rel="noreferrer"
              data-testid="link-hero-whatsapp"
            >
              <MessageCircle size={15} /> Order via WhatsApp
            </a>
          </div>
        </div>
        <Link
          className="hero-visual"
          href={`/products/${current.product.slug}`}
          aria-label={`Shop ${current.product.name}`}
        >
          <ProductArtwork product={current.product} />
        </Link>
        <div className="hero-stats">
          <div className="hero-stat">
            <strong>100%</strong>
            <span>Verified genuine</span>
          </div>
          <div className="hero-stat">
            <strong>47</strong>
            <span>Counties delivered</span>
          </div>
          <div className="hero-stat">
            <strong>CBD</strong>
            <span>Walk-in showroom</span>
          </div>
        </div>
        <div className="hero-controls">
          <button
            className="circle-control"
            onClick={() => advance(-1)}
            aria-label="Previous promotion"
            data-testid="button-hero-previous"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="circle-control"
            onClick={() => advance(1)}
            aria-label="Next promotion"
            data-testid="button-hero-next"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="hero-aside">
        <Link className="promo-card promo-sand" href="/new-arrivals" data-testid="link-promo-new">
          <div>
            <span className="promo-tag">Just arrived</span>
            <h3>Find your next favourite.</h3>
            <p>Fresh finds, newly stocked.</p>
          </div>
          <ProductArtwork product={products[3]} />
        </Link>
        <Link className="promo-card promo-rose" href="/best-sellers" data-testid="link-promo-best">
          <div>
            <span className="promo-tag">Customer favourites</span>
            <h3>Good picks. Proven useful.</h3>
            <p>Shop the best sellers.</p>
          </div>
          <ProductArtwork product={products[0]} />
        </Link>
      </div>
    </section>
  );
}
