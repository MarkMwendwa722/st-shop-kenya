import type { Metadata } from 'next';
import { SearchPage } from '@/components/shop/search-page';
import type { SearchParamsInput } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search the Zentora collection of locally stocked products.',
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

export default async function SearchRoute({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const params = await searchParams;
  return <SearchPage q={first(params.q)} category={first(params.category)} />;
}
