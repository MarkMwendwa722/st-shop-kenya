'use client';

import Link from 'next/link';
import { Heart, MessageCircle, ShoppingCart } from 'lucide-react';
import type { Product } from '@/lib/data/products';
import { money, productWa } from '@/lib/utils';
import { useShop } from '@/components/layout/shop-provider';
import { ProductArtwork } from './product-artwork';

export function ProductCard({ product }: { product: Product }) {
  const shop = useShop();
  const wished = shop.wishlist.includes(product.id);
  return (
    <article className="product-card" data-testid={`card-product-${product.id}`}>
      <div className="product-card-top">
        <Link className="category-label" href={`/category/${product.categorySlug}`}>
          {product.category}
        </Link>
        <button
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`icon-button ${wished ? 'active' : ''}`}
          onClick={() => shop.toggleWish(product.id)}
          data-testid={`button-wishlist-${product.id}`}
        >
          <Heart size={17} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>
      <Link
        className="product-image"
        href={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
        data-testid={`link-product-image-${product.id}`}
      >
        <ProductArtwork product={product} />
        {product.badge && <span className="badge">{product.badge}</span>}
      </Link>
      <div className="product-details">
        <Link href={`/products/${product.slug}`} data-testid={`link-product-${product.id}`}>
          <div className="product-meta">{product.brand}</div>
          <h3>{product.name}</h3>
        </Link>
        <div className="price-line">
          <span className="price">{money(product.price)}</span>
          {product.compareAtPrice && (
            <span className="old-price">{money(product.compareAtPrice)}</span>
          )}
        </div>
        <div className="stock">
          {product.stockQuantity > 0 ? 'In stock · Nairobi CBD' : 'Available to order'}
        </div>
      </div>
      <div className="card-actions">
        <button
          className="btn btn-green"
          onClick={() => shop.add(product.id)}
          data-testid={`button-add-cart-${product.id}`}
        >
          <ShoppingCart size={13} /> Add to cart
        </button>
        <a
          className="btn btn-soft"
          href={productWa(product)}
          target="_blank"
          rel="noreferrer"
          data-testid={`link-whatsapp-product-${product.id}`}
        >
          <MessageCircle size={13} /> WhatsApp
        </a>
      </div>
    </article>
  );
}
