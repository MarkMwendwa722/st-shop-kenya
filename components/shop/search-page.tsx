'use client';

import { useCatalog } from '@/components/layout/catalog-provider';
import { ProductGrid } from '@/components/products/product-grid';

export function SearchPage({ q, category }: { q: string; category: string }) {
  const products = useCatalog();
  const term = q || '';
  const matching = products.filter((product) => {
    const text =
      `${product.name} ${product.brand} ${product.category} ${product.keywords.join(' ')}`.toLowerCase();
    return (
      (!term || text.includes(term.toLowerCase())) &&
      (!category || product.categorySlug === category)
    );
  });
  return (
    <main className="container page-main">
      <div className="section-heading">
        <div>
          <h2>Search results</h2>
          <p>
            {term ? (
              <>
                Showing matches for <strong>“{term}”</strong>
              </>
            ) : (
              'Explore our locally stocked products.'
            )}
          </p>
        </div>
        <span className="category-label">{matching.length} results</span>
      </div>
      <ProductGrid
        items={matching}
        emptyTitle="No matches found"
        emptyText="Try a different term, or browse the full ST SHOP collection."
      />
    </main>
  );
}
