import type { Metadata } from 'next';
import { products } from '@/lib/data/products';
import { CatalogPage } from '@/components/catalog/catalog-page';
import type { SearchParamsInput } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Deals & offers',
  description: 'Useful finds at a little friendlier price.',
};

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <CatalogPage
      title="Deals & clearance"
      description="Useful finds at a little friendlier price."
      productsSubset={products.filter((p) => !!p.isDeal)}
      searchParams={await searchParams}
    />
  );
}
