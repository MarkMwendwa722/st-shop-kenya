import Link from 'next/link';
import { PackageCheck } from 'lucide-react';
import type { Product } from '@/lib/data/products';
import { ProductCard } from './product-card';

export function ProductGrid({
  items,
  emptyTitle = 'Nothing here just yet',
  emptyText = 'Try another category or explore all of our practical finds.',
}: {
  items: Product[];
  emptyTitle?: string;
  emptyText?: string;
}) {
  if (!items.length)
    return (
      <div className="empty-state">
        <PackageCheck size={34} color="#7893a7" />
        <h2>{emptyTitle}</h2>
        <p>{emptyText}</p>
        <Link className="btn btn-blue" href="/products">
          Browse all products
        </Link>
      </div>
    );
  return (
    <div className="product-grid">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
