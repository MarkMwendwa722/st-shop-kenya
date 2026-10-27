import type { Metadata } from 'next';
import { products } from '@/lib/data/products';
import { CatalogPage } from '@/components/catalog/catalog-page';
import type { SearchParamsInput } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'New arrivals',
  description: 'Freshly stocked products from the ST SHOP team.',
};

export default async function NewArrivalsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return (
    <CatalogPage
      title="Just arrived"
      description="Freshly stocked products from the ST SHOP team."
      productsSubset={products.filter((p) => !!p.isNew)}
      searchParams={await searchParams}
    />
  );
}
