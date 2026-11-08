'use client';

import { useCatalog } from '@/components/layout/catalog-provider';
import { useShop } from '@/components/layout/shop-provider';
import { ProductGrid } from '@/components/products/product-grid';

export function WishlistPage() {
  const shop = useShop();
  const products = useCatalog();
  if (!shop.hydrated) return <main className="container page-main" />;
  const saved = products.filter((product) => shop.wishlist.includes(product.id));
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h1 style={{ fontSize: 27, margin: 0 }}>Your wishlist</h1>
          <p>Keep the practical finds you’re considering close by.</p>
        </div>
        <span className="category-label">{saved.length} saved</span>
      </div>
      <ProductGrid
        items={saved}
        emptyTitle="Your wishlist is waiting"
        emptyText="Tap the heart on a product to save it here for later."
      />
    </main>
  );
}
