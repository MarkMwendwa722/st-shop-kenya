'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, SlidersHorizontal, Truck, X } from 'lucide-react';
import { categories, type Product } from '@/lib/data/products';
import { useCatalog } from '@/components/layout/catalog-provider';
import { toURLSearchParams, type SearchParamsInput } from '@/lib/utils';
import { ProductGrid } from '@/components/products/product-grid';

function ProductFilters({
  category,
  params,
  onChange,
  onReset,
}: {
  category?: string;
  params: URLSearchParams;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}) {
  const [minDraft, setMinDraft] = useState(params.get('min') || '');
  const [maxDraft, setMaxDraft] = useState(params.get('max') || '');
  const paramsString = params.toString();
  useEffect(() => {
    setMinDraft(params.get('min') || '');
    setMaxDraft(params.get('max') || '');
  }, [paramsString]);
  const catalog = useCatalog();
  const brands = [...new Set(catalog.map((product) => product.brand))].sort((a, b) => a.localeCompare(b));
  const chosenBrands = params.getAll('brand');
  const chosenCategory = params.get('category') || category || '';
  const toggleBrand = (brand: string, checked: boolean) => {
    const updated = new URLSearchParams(params.toString());
    updated.delete('brand');
    const next = checked ? [...chosenBrands, brand] : chosenBrands.filter((b) => b !== brand);
    next.forEach((item) => updated.append('brand', item));
    updated.delete('page');
    onChange('__query', updated.toString());
  };
  return (
    <aside className="filters" data-testid="panel-filters">
      <div className="filter-heading">
        <span>Refine your finds</span>
        <button onClick={onReset} data-testid="button-reset-filters">
          Reset
        </button>
      </div>
      <div className="filter-group">
        <h4>Category</h4>
        <label className="filter-option">
          <input
            type="radio"
            name="catalog-category"
            checked={!chosenCategory}
            onChange={() => onChange('category', '')}
          />
          All categories
        </label>
        {categories.slice(0, 6).map((c) => (
          <label className="filter-option" key={c.slug}>
            <input
              type="radio"
              name="catalog-category"
              checked={chosenCategory === c.slug}
              onChange={() => onChange('category', c.slug)}
            />
            {c.short}
          </label>
        ))}
      </div>
      <div className="filter-group">
        <h4>Brand</h4>
        {brands.map(
          (brand) => (
            <label className="filter-option" key={brand}>
              <input
                type="checkbox"
                checked={chosenBrands.includes(brand)}
                onChange={(e) => toggleBrand(brand, e.target.checked)}
              />
              {brand}
            </label>
          ),
        )}
      </div>
      <div className="filter-group">
        <h4>Price range (KES)</h4>
        <div className="price-inputs">
          <input
            aria-label="Minimum price"
            type="number"
            placeholder="Min"
            min="0"
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
            data-testid="input-price-min"
          />
          <input
            aria-label="Maximum price"
            type="number"
            placeholder="Max"
            min="0"
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
            data-testid="input-price-max"
          />
        </div>
        <button
          className="btn btn-blue filter-apply"
          onClick={() => onChange('range', `${minDraft}|${maxDraft}`)}
          data-testid="button-apply-price"
        >
          Apply price
        </button>
      </div>
    </aside>
  );
}

export function CatalogPage({
  title = 'Shop all finds',
  description = 'Useful everyday products, stocked locally and ready to go.',
  initialCategory,
  productsSubset,
  preset,
  searchParams,
}: {
  title?: string;
  description?: string;
  initialCategory?: string;
  productsSubset?: Product[];
  preset?: 'deals' | 'new' | 'bestsellers';
  searchParams: SearchParamsInput;
}) {
  const catalog = useCatalog();
  const pathname = usePathname();
  const router = useRouter();
  const params = useMemo(() => toURLSearchParams(searchParams), [searchParams]);
  const [filterOpen, setFilterOpen] = useState(false);
  const category = initialCategory || params.get('category') || '';
  const navigate = (query: string) =>
    router.push(`${pathname}${query ? `?${query}` : ''}`);
  const update = (key: string, value: string) => {
    if (key === '__query') {
      navigate(value);
      return;
    }
    if (key === 'range') {
      const [min, max] = value.split('|');
      const updated = new URLSearchParams(params.toString());
      if (min) updated.set('min', min);
      else updated.delete('min');
      if (max) updated.set('max', max);
      else updated.delete('max');
      updated.delete('page');
      navigate(updated.toString());
      return;
    }
    const updated = new URLSearchParams(params.toString());
    if (key === 'category') updated.delete('category');
    if (value) updated.set(key, value);
    else updated.delete(key);
    updated.delete('page');
    navigate(updated.toString());
  };
  const reset = () => router.push(pathname);
  const paramsString = params.toString();
  const source = useMemo(() => {
    if (preset === 'deals') return catalog.filter((product) => product.isDeal);
    if (preset === 'new') return catalog.filter((product) => product.isNew);
    if (preset === 'bestsellers') return catalog.filter((product) => product.isBestSeller);
    return productsSubset ?? catalog;
  }, [catalog, preset, productsSubset]);
  const filtered = useMemo(() => {
    let result = [...source];
    if (category) result = result.filter((p) => p.categorySlug === category);
    for (const brand of params.getAll('brand'))
      result = result.filter((p) => p.brand === brand);
    if (params.get('min')) result = result.filter((p) => p.price >= Number(params.get('min')));
    if (params.get('max')) result = result.filter((p) => p.price <= Number(params.get('max')));
    const sort = params.get('sort');
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    else if (sort === 'best-selling')
      result.sort((a, b) => Number(!!b.isBestSeller) - Number(!!a.isBestSeller));
    else if (sort === 'newest') result.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    return result;
  }, [source, category, paramsString]);
  const perPage = 32;
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const page = Math.min(Math.max(Number(params.get('page') || 1), 1), pageCount);
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  const setPage = (newPage: number) => {
    const p = new URLSearchParams(params.toString());
    if (newPage <= 1) p.delete('page');
    else p.set('page', String(newPage));
    navigate(p.toString());
  };
  const categoryName = categories.find((c) => c.slug === category)?.name;
  return (
    <>
      <div className="catalog-head">
        <div className="container catalog-title">
          <div>
            <h1>{categoryName || title}</h1>
            <p>{description}</p>
          </div>
          <span className="category-label">Nairobi stock · Nationwide delivery</span>
        </div>
      </div>
      <main className="container catalog-layout">
        <div className="desktop-filters">
          <ProductFilters
            category={initialCategory}
            params={params}
            onChange={update}
            onReset={reset}
          />
        </div>
        <section>
          <div className="catalog-controls">
            <span className="result-count" data-testid="text-result-count">
              {filtered.length
                ? `Showing ${(page - 1) * perPage + 1}–${Math.min(page * perPage, filtered.length)} of ${filtered.length} finds`
                : '0 finds'}
            </span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                className="btn btn-soft mobile-filter"
                onClick={() => setFilterOpen(true)}
                data-testid="button-mobile-filters"
              >
                <SlidersHorizontal size={14} /> Filters
              </button>
              <label className="result-count">Sort:</label>
              <select
                className="sort-select"
                aria-label="Sort products"
                value={params.get('sort') || 'newest'}
                onChange={(e) => update('sort', e.target.value)}
                data-testid="select-sort"
              >
                <option value="newest">Newest arrivals</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="best-selling">Best selling</option>
              </select>
            </div>
          </div>
          <ProductGrid items={visible} />
          <div className="pagination">
            <button onClick={() => setPage(page - 1)} disabled={page <= 1} data-testid="button-page-previous">
              <ChevronLeft size={14} /> Prev
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                className={page === num ? 'current' : ''}
                onClick={() => setPage(num)}
                data-testid={`button-page-${num}`}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= pageCount}
              data-testid="button-page-next"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
          <div className="delivery-note">
            <Truck size={18} />{' '}
            <span>
              Choose Nairobi CBD pickup or countrywide courier delivery at checkout. Delivery cost
              is shown before you place your demo order.
            </span>
          </div>
        </section>
      </main>
      {filterOpen && (
        <>
          <div className="overlay" onClick={() => setFilterOpen(false)} />
          <div className="drawer">
            <div className="drawer-head">
              <strong>Filter products</strong>
              <button onClick={() => setFilterOpen(false)} aria-label="Close filters">
                <X size={17} />
              </button>
            </div>
            <ProductFilters
              category={initialCategory}
              params={params}
              onChange={update}
              onReset={reset}
            />
            <button
              className="btn btn-blue"
              style={{ width: '100%', marginTop: 13 }}
              onClick={() => setFilterOpen(false)}
            >
              Show {filtered.length} finds
            </button>
          </div>
        </>
      )}
    </>
  );
}
