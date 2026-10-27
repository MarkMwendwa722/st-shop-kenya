import type { Metadata } from 'next';
import { CatalogPage } from '@/components/catalog/catalog-page';
import type { SearchParamsInput } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Shop products',
  description: 'Useful everyday products, stocked locally and ready to go.',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  return <CatalogPage searchParams={await searchParams} />;
}
