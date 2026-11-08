const origin = 'https://zentorashop.co.ke';

function textField(value) {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (value.Valid && typeof value.String === 'string') return value.String.trim();
  return '';
}

function visualFor(category) {
  const name = category.toLowerCase();
  if (/bike|bicycle|sport/.test(name)) return 'bike';
  if (/agri|farm|incub/.test(name)) return 'agriculture';
  if (/tablet|phone|communic/.test(name)) return 'tablet';
  if (/tool|compress|drill/.test(name)) return 'tools';
  if (/\b(auto|car|garage)\b/.test(name)) return 'auto';
  if (/chair|patio|outdoor|camp/.test(name)) return 'home';
  if (/baby|kid|furniture|office|book|station/.test(name)) return 'furniture';
  if (/beauty|care|groom|health/.test(name)) return 'care';
  return 'appliance';
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function parseCopy(raw) {
  const text = raw.replace(/\r/g, '').trim();
  if (!text) return { description: '', features: [], specifications: {} };
  const featureSplit = text.split(/\nKey Features\n/i);
  const overview = featureSplit[0].replace(/^Overview\n/i, '').trim();
  const features = [];
  const specifications = {};
  if (featureSplit[1]) {
    const [featureBlock, specAndRest = ''] = featureSplit[1].split(/\nSpecifications\n/i);
    for (const line of featureBlock.split('\n')) {
      const item = line.replace(/^[*•\-]+\s*/, '').trim();
      if (item && !item.endsWith(':') && item.length < 140) features.push(item);
    }
    const specBlock = specAndRest.split(/\nWho the Product/i)[0];
    for (const line of specBlock.split('\n')) {
      const match = line.replace(/^[*•\-]+\s*/, '').match(/^([^:]{2,40}):\s*(.+)$/);
      if (match) specifications[match[1].trim()] = match[2].trim();
    }
  }
  return {
    description: overview.replace(/\n{2,}/g, '\n\n').slice(0, 1600),
    features: features.slice(0, 8),
    specifications,
  };
}

async function getJson(path) {
  const response = await fetch(`${origin}${path}`);
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  const body = await response.json();
  if (!body.success) throw new Error(`${path} was not successful`);
  return body.data;
}

const listed = [];
for (let page = 1; page < 20; page += 1) {
  const data = await getJson(`/api/catalog/products?page=${page}&size=50`);
  listed.push(...data.items);
  if (listed.length >= data.total || data.items.length === 0) break;
}

let bestSellerIds = new Set();
try {
  const best = await getJson('/api/catalog/products?page=1&size=12&feed_type=best_sellers');
  bestSellerIds = new Set(best.items.map((item) => item.product_id));
} catch {
  bestSellerIds = new Set();
}

const details = new Map();
const queue = [...listed];
async function worker() {
  while (queue.length) {
    const item = queue.shift();
    const data = await getJson(`/api/catalog/products/${item.product_id}`);
    details.set(item.product_id, data);
  }
}
await Promise.all(Array.from({ length: 6 }, () => worker()));

const categoryNames = [...new Set(listed.map((item) => item.category).filter(Boolean))].sort((a, b) =>
  a.localeCompare(b),
);
const categories = categoryNames.map((name) => ({
  name,
  short: name,
  slug: slugify(name),
  visual: visualFor(name),
}));

const products = listed.map((item, index) => {
  const detail = details.get(item.product_id);
  const copy = parseCopy(textField(detail?.description));
  const shortDescription = textField(detail?.short_description) || copy.description.split('\n')[0] || item.name;
  const price = Math.round(Number(item.price) || 0);
  const basePrice = Math.round(Number(detail?.base_price) || 0);
  const compareAtPrice = basePrice > price ? basePrice : undefined;
  const image =
    detail?.images?.find((entry) => entry.is_primary)?.image_url ||
    detail?.images?.[0]?.image_url ||
    item.primary_image ||
    '';
  const brand = !item.brand || item.brand === 'Generic' ? 'Zentora' : item.brand;
  const categorySlug = slugify(item.category || 'home');
  return {
    id: `z${item.product_id}`,
    slug: item.slug,
    name: item.name,
    brand,
    category: item.category || 'Home',
    categorySlug,
    price,
    ...(compareAtPrice ? { compareAtPrice } : {}),
    description: copy.description || shortDescription,
    shortDescription,
    stockQuantity: item.inventory_status === 'out_of_stock' ? 0 : 8,
    ...(index < 8 ? { badge: 'New' } : compareAtPrice ? { badge: 'Offer' } : {}),
    features: copy.features,
    specifications: copy.specifications,
    keywords: [...new Set(`${item.name} ${brand} ${item.category}`.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2))],
    isFeatured: Boolean(detail?.is_featured),
    isBestSeller: bestSellerIds.has(item.product_id),
    isNew: index < 12,
    isDeal: Boolean(compareAtPrice),
    visual: visualFor(item.category || ''),
    ...(image ? { image } : {}),
  };
});

const file = new URL('../lib/data/catalog.json', import.meta.url);
await import('node:fs/promises').then(({ writeFile }) =>
  writeFile(file, JSON.stringify({ categories, products }, null, 2)),
);
console.log(`Wrote ${products.length} products and ${categories.length} categories`);
