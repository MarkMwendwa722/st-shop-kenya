'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { products, type Product } from '@/lib/data/products';
import { money, productWa } from '@/lib/utils';
import { useShop } from '@/components/layout/shop-provider';
import { ProductArtwork } from '@/components/products/product-artwork';
import { ProductGrid } from '@/components/products/product-grid';

export function ProductDetailPage({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const shop = useShop();
  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);
  const wished = shop.wishlist.includes(product.id);
  return (
    <main className="container page-main">
      <div className="result-count" style={{ marginBottom: 15 }}>
        <Link href="/">Home</Link> / <Link href={`/category/${product.categorySlug}`}>{product.category}</Link> / {product.name}
      </div>
      <section className="product-detail">
        <div className="detail-image">
          <ProductArtwork product={product} />
        </div>
        <div className="detail-copy">
          <span className="category-label">{product.category}</span>
          <div className="product-meta" style={{ marginTop: 12 }}>
            {product.brand} ·{' '}
            <Star
              size={12}
              fill="#eeb149"
              color="#eeb149"
              style={{ display: 'inline', verticalAlign: 'middle' }}
            />{' '}
            4.8 customer rating
          </div>
          <h1>{product.name}</h1>
          <p>{product.shortDescription}</p>
          <div className="detail-price">
            {money(product.price)}
            {product.compareAtPrice && <del>{money(product.compareAtPrice)}</del>}
          </div>
          <div className="stock">{product.stockQuantity} available in Nairobi</div>
          <div className="qty-control">
            <button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              <Minus size={14} />
            </button>
            <span data-testid="text-product-quantity">{quantity}</span>
            <button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>
              <Plus size={14} />
            </button>
          </div>
          <button
            className="btn btn-blue"
            onClick={() => shop.add(product.id, quantity)}
            data-testid="button-detail-add-cart"
          >
            <ShoppingCart size={15} /> Add to cart
          </button>
          <button
            className="icon-button"
            style={{ display: 'inline-flex', marginLeft: 12, gap: 6 }}
            onClick={() => shop.toggleWish(product.id)}
            data-testid="button-detail-wishlist"
          >
            <Heart size={17} fill={wished ? 'currentColor' : 'none'} />
            {wished ? 'Saved' : 'Save'}
          </button>
          <a
            className="btn btn-green"
            style={{ display: 'flex', width: 'max-content', marginTop: 10 }}
            href={productWa(product, quantity)}
            target="_blank"
            rel="noreferrer"
            data-testid="link-detail-whatsapp"
          >
            <MessageCircle size={15} /> Order on WhatsApp
          </a>
          <div className="detail-tabs">
            <h3>Why you’ll like it</h3>
            <ul>
              {product.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <h3>Delivery & pickup</h3>
            <p>
              Pickup from Accra Towers, Nairobi CBD, or choose a courier delivery option at checkout.
              Our team can confirm availability and delivery timing on WhatsApp.
            </p>
          </div>
        </div>
      </section>
      <section className="detail-tabs">
        <h3>Specifications</h3>
        <div className="spec-grid">
          {Object.entries(product.specifications).map(([k, v]) => (
            <div key={k}>
              <strong>{k}</strong>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="section-heading">
        <div>
          <h2>You may also like</h2>
          <p>More finds from {product.category}.</p>
        </div>
      </div>
      <ProductGrid items={related} />
    </main>
  );
}
