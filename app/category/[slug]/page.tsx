import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { categories } from '@/lib/data/products';
import { CatalogPage } from '@/components/catalog/catalog-page';
import type { SearchParamsInput } from '@/lib/utils';

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `Browse ${category.name.toLowerCase()} selected for everyday use.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return (
    <CatalogPage
      title={category.name}
      description={`Browse ${category.name.toLowerCase()} selected for everyday use.`}
      initialCategory={category.slug}
      searchParams={await searchParams}
    />
  );
}
