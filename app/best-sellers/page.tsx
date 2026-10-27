import type { Metadata } from 'next';
import { products } from '@/lib/data/products';
import { CatalogPage } from '@/components/catalog/catalog-page';
import type { SearchParamsInput } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Best sellers',
  description: 'Reliable picks that shoppers come back for.',
};

export default async function BestSellersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <CatalogPage
      title="Customer favourites"
      description="Reliable picks that shoppers come back for."
      productsSubset={products.filter((p) => !!p.isBestSeller)}
      searchParams={await searchParams}
    />
  );
}
