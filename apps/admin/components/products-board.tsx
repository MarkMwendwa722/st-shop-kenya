'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, money } from '@/lib/api';
import { visuals, type Product, type Visual } from '@/lib/types';
import { useAdminKey } from './shell';

type Draft = {
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  slug: string;
  price: string;
  compareAtPrice: string;
  stockQuantity: string;
  shortDescription: string;
  description: string;
  badge: string;
  visual: Visual;
  features: string;
  keywords: string;
  specifications: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  isDeal: boolean;
};

const blank: Draft = {
  name: '',
  brand: '',
  category: '',
  categorySlug: '',
  slug: '',
  price: '',
  compareAtPrice: '',
  stockQuantity: '0',
  shortDescription: '',
  description: '',
  badge: '',
  visual: 'home',
  features: '',
  keywords: '',
  specifications: '',
  isFeatured: false,
  isBestSeller: false,
  isNew: false,
  isDeal: false,
};

function toDraft(product: Product): Draft {
  return {
    name: product.name,
    brand: product.brand,
    category: product.category,
    categorySlug: product.categorySlug,
    slug: product.slug,
    price: String(product.price),
    compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
    stockQuantity: String(product.stockQuantity),
    shortDescription: product.shortDescription,
    description: product.description,
    badge: product.badge ?? '',
    visual: product.visual,
    features: product.features.join('\n'),
    keywords: product.keywords.join(', '),
    specifications: Object.entries(product.specifications)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n'),
    isFeatured: !!product.isFeatured,
    isBestSeller: !!product.isBestSeller,
    isNew: !!product.isNew,
    isDeal: !!product.isDeal,
  };
}

function specsFromText(value: string) {
  const specs: Record<string, string> = {};
  for (const line of value.split('\n')) {
    const index = line.indexOf(':');
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    const entry = line.slice(index + 1).trim();
    if (key && entry) specs[key] = entry;
  }
  return specs;
}

export function ProductsBoard() {
  const key = useAdminKey();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    api<Product[]>('/products', key)
      .then((rows) => {
        setProducts(rows);
        setError('');
      })
      .catch((reason: Error) => setError(reason.message));
  };

  useEffect(() => {
    load();
  }, [key]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      `${product.name} ${product.brand} ${product.category} ${product.slug}`.toLowerCase().includes(term),
    );
  }, [products, query]);

  const editing = products.find((product) => product.id === selected) ?? null;

  const startNew = () => {
    setSelected(null);
    setDraft(blank);
    setError('');
  };

  const startEdit = (product: Product) => {
    setSelected(product.id);
    setDraft(toDraft(product));
    setError('');
  };

  const set = <K extends keyof Draft>(field: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [field]: value }));

  const save = async () => {
    setSaving(true);
    setError('');
    const body = {
      name: draft.name,
      brand: draft.brand,
      category: draft.category,
      categorySlug: draft.categorySlug,
      slug: draft.slug,
      price: Number(draft.price),
      compareAtPrice: draft.compareAtPrice.trim() ? Number(draft.compareAtPrice) : null,
      stockQuantity: Number(draft.stockQuantity),
      shortDescription: draft.shortDescription,
      description: draft.description,
      badge: draft.badge,
      visual: draft.visual,
      features: draft.features.split('\n').map((line) => line.trim()).filter(Boolean),
      keywords: draft.keywords.split(',').map((word) => word.trim()).filter(Boolean),
      specifications: specsFromText(draft.specifications),
      isFeatured: draft.isFeatured,
      isBestSeller: draft.isBestSeller,
      isNew: draft.isNew,
      isDeal: draft.isDeal,
    };
    try {
      const saved = await api<Product>(selected ? `/products/${selected}` : '/products', key, {
        method: selected ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      });
      setSelected(saved.id);
      setDraft(toDraft(saved));
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the product');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!selected || !editing) return;
    if (!window.confirm(`Delete ${editing.name}? Orders that already include it stay as they were.`)) return;
    setSaving(true);
    try {
      await api(`/products/${selected}`, key, { method: 'DELETE' });
      startNew();
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not delete the product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Products</h1>
          <p>
            {products.length === 1 ? '1 product' : `${products.length} products`} in the catalogue.
          </p>
        </div>
        <button type="button" onClick={startNew}>
          New product
        </button>
      </div>
      {error ? <div className="banner">{error}</div> : null}
      <div className="layout">
        <section className="panel">
          <div className="toolbar">
            <input
              value={query}
              placeholder="Search name, brand or category"
              aria-label="Search products"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {visible.length ? (
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Flags</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr
                    key={product.id}
                    className={product.id === selected ? 'selected' : ''}
                    onClick={() => startEdit(product)}
                  >
                    <td>
                      <strong>{product.name}</strong>
                      <span>
                        {product.brand} · {product.category}
                      </span>
                    </td>
                    <td>{money(product.price)}</td>
                    <td>{product.stockQuantity}</td>
                    <td>
                      <div className="pills">
                        {product.isFeatured ? <span className="pill">Featured</span> : null}
                        {product.isBestSeller ? <span className="pill">Best seller</span> : null}
                        {product.isNew ? <span className="pill">New</span> : null}
                        {product.isDeal ? <span className="pill deal">Deal</span> : null}
                      </div>
                    </td>
                    <td>
                      <button className="ghost" type="button" onClick={() => startEdit(product)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty">No products match this search.</p>
          )}
        </section>
        <form
          className="panel panel-pad"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <h2 className="form-title">{editing ? 'Edit product' : 'New product'}</h2>
          <div className="form-grid">
            <label className="span-2">
              Name
              <input required value={draft.name} onChange={(event) => set('name', event.target.value)} />
            </label>
            <label>
              Brand
              <input required value={draft.brand} onChange={(event) => set('brand', event.target.value)} />
            </label>
            <label>
              Artwork
              <select value={draft.visual} onChange={(event) => set('visual', event.target.value as Visual)}>
                {visuals.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <input required value={draft.category} onChange={(event) => set('category', event.target.value)} />
            </label>
            <label>
              Category slug
              <input
                required
                value={draft.categorySlug}
                onChange={(event) => set('categorySlug', event.target.value)}
                placeholder="agriculture"
              />
            </label>
            <label>
              Price (KES)
              <input
                required
                type="number"
                min="0"
                step="1"
                value={draft.price}
                onChange={(event) => set('price', event.target.value)}
              />
            </label>
            <label>
              Compare-at price
              <input
                type="number"
                min="0"
                step="1"
                value={draft.compareAtPrice}
                onChange={(event) => set('compareAtPrice', event.target.value)}
              />
            </label>
            <label>
              Stock
              <input
                required
                type="number"
                min="0"
                step="1"
                value={draft.stockQuantity}
                onChange={(event) => set('stockQuantity', event.target.value)}
              />
            </label>
            <label>
              Badge
              <input value={draft.badge} onChange={(event) => set('badge', event.target.value)} />
            </label>
            <label className="span-2">
              Slug
              <input
                value={draft.slug}
                placeholder="Leave blank to build one from the name"
                onChange={(event) => set('slug', event.target.value)}
              />
            </label>
            <label className="span-2">
              Short description
              <input
                required
                value={draft.shortDescription}
                onChange={(event) => set('shortDescription', event.target.value)}
              />
            </label>
            <label className="span-2">
              Description
              <textarea
                required
                rows={3}
                value={draft.description}
                onChange={(event) => set('description', event.target.value)}
              />
            </label>
            <label className="span-2">
              Features, one per line
              <textarea rows={3} value={draft.features} onChange={(event) => set('features', event.target.value)} />
            </label>
            <label className="span-2">
              Specifications, one “Label: value” per line
              <textarea
                rows={3}
                value={draft.specifications}
                onChange={(event) => set('specifications', event.target.value)}
              />
            </label>
            <label className="span-2">
              Keywords, separated by commas
              <input value={draft.keywords} onChange={(event) => set('keywords', event.target.value)} />
            </label>
            <div className="checks span-2">
              <label>
                <input
                  type="checkbox"
                  checked={draft.isFeatured}
                  onChange={(event) => set('isFeatured', event.target.checked)}
                />
                Featured
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.isBestSeller}
                  onChange={(event) => set('isBestSeller', event.target.checked)}
                />
                Best seller
              </label>
              <label>
                <input type="checkbox" checked={draft.isNew} onChange={(event) => set('isNew', event.target.checked)} />
                New
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.isDeal}
                  onChange={(event) => set('isDeal', event.target.checked)}
                />
                Deal
              </label>
            </div>
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save product'}
            </button>
            {editing ? (
              <button className="danger" type="button" disabled={saving} onClick={() => void remove()}>
                Delete
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </>
  );
}
