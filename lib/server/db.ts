import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { getServers, promises as dnsPromises, setServers } from 'node:dns';
import { promisify } from 'node:util';
import { MongoClient, type ClientSession, type Collection } from 'mongodb';
import { products as seedProducts, type Product, type Visual } from '@/lib/data/products';
import {
  getCachedProductList,
  invalidateProductCache,
  setCachedProductList,
} from '@/lib/server/product-cache';

function ensurePublicDns() {
  // Always prefer public resolvers first. Windows loopback DNS stubs often refuse
  // mongodb+srv SRV lookups even when the OS resolver works.
  setServers(['1.1.1.1', '8.8.8.8', ...getServers().filter((server) => server !== '1.1.1.1' && server !== '8.8.8.8')]);
}

ensurePublicDns();

async function resolveMongoUri(uri: string) {
  ensurePublicDns();
  if (!uri.startsWith('mongodb+srv://')) return uri;

  const parsed = new URL(uri.replace(/^mongodb\+srv:/, 'https:'));
  const hostname = parsed.hostname;
  const auth =
    parsed.username || parsed.password
      ? `${decodeURIComponent(parsed.username)}:${decodeURIComponent(parsed.password)}@`
      : '';
  const dbPath = parsed.pathname || '/';
  const params = new URLSearchParams(parsed.search);

  const [srvRecords, txtRecords] = await Promise.all([
    dnsPromises.resolveSrv(`_mongodb._tcp.${hostname}`),
    dnsPromises.resolveTxt(hostname).catch(() => [] as string[][]),
  ]);

  for (const chunks of txtRecords) {
    const text = chunks.join('');
    for (const part of text.split('&')) {
      const [key, value] = part.split('=');
      if (key && value && !params.has(key)) params.set(key, value);
    }
  }

  params.set('tls', 'true');
  const hosts = srvRecords
    .sort((a, b) => a.priority - b.priority || b.weight - a.weight)
    .map((record) => `${record.name}:${record.port}`)
    .join(',');

  return `mongodb://${auth}${hosts}${dbPath}?${params.toString()}`;
}

export type { Product, Visual };

export type OrderItem = {
  productId: string;
  name: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  customer: string;
  phone: string;
  email: string;
  delivery: string;
  county: string;
  town: string;
  address: string;
  payment: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: string;
};

type ProductDoc = Product & { _id: string };
type OrderDoc = Order & { _id: string };

type AdminDoc = {
  _id: string;
  username: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
};

type DbCache = {
  client: MongoClient | null;
  ready: Promise<void> | null;
  bootstrapped: boolean;
};

const globalForMongo = globalThis as typeof globalThis & { __stShopDb?: DbCache };
const cache: DbCache = globalForMongo.__stShopDb ?? { client: null, ready: null, bootstrapped: false };
globalForMongo.__stShopDb = cache;

const visuals = new Set<Visual>([
  'bike',
  'appliance',
  'agriculture',
  'tablet',
  'tools',
  'furniture',
  'home',
  'auto',
  'care',
]);

export const ORDER_STATUSES = [
  'Order placed',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Cancelled',
] as const;

const scrypt = promisify(scryptCallback);

function getUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is missing. Add it to the server environment.');
  return uri;
}

function collections(client: MongoClient) {
  const database = client.db();
  return {
    database,
    products: database.collection<ProductDoc>('products'),
    orders: database.collection<OrderDoc>('orders'),
    admins: database.collection<AdminDoc>('admins'),
  };
}

function fromProduct(doc: ProductDoc | null): Product | null {
  if (!doc) return null;
  const { _id, ...product } = doc;
  return { ...product, id: product.id || _id };
}

function fromOrder(doc: OrderDoc | null): Order | null {
  if (!doc) return null;
  const { _id, ...order } = doc;
  return { ...order, id: order.id || _id };
}

async function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
  const derived = (await scrypt(password, salt, 32)) as Buffer;
  return { passwordHash: derived.toString('hex'), passwordSalt: salt };
}

async function bootstrap(client: MongoClient) {
  const { products, orders, admins } = collections(client);
  await products.createIndex({ slug: 1 }, { unique: true });
  await orders.createIndex({ createdAt: -1 });
  await admins.createIndex({ username: 1 }, { unique: true });
  await admins.createIndex({ email: 1 }, { unique: true });

  if ((await products.countDocuments()) === 0 && seedProducts.length > 0) {
    await products.insertMany(seedProducts.map((product) => ({ ...product, _id: product.id })));
  }

  if ((await admins.countDocuments()) === 0) {
    const username = (process.env.ADMIN_USERNAME ?? 'admin').toLowerCase();
    const email = (process.env.ADMIN_EMAIL ?? 'admin@stshop.ke').toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? 'admin123';
    await admins.insertOne({ _id: username, username, email, ...(await hashPassword(password)) });
  }
}

export async function connect() {
  if (!cache.ready) {
    cache.ready = (async () => {
      const uri = await resolveMongoUri(getUri());
      if (!cache.client) cache.client = new MongoClient(uri);
      await cache.client.connect();
      if (!cache.bootstrapped) {
        await bootstrap(cache.client);
        cache.bootstrapped = true;
      }
    })().catch((error) => {
      cache.client = null;
      cache.ready = null;
      cache.bootstrapped = false;
      throw error;
    });
  }
  await cache.ready;
  return cache.client!;
}

async function store() {
  const client = await connect();
  return { client, ...collections(client) };
}

export async function verifyAdmin(identity: string, password: string) {
  const key = identity.trim().toLowerCase();
  if (!key || !password) return null;
  const { admins } = await store();
  const admin = await admins.findOne({ $or: [{ username: key }, { email: key }] });
  if (!admin) return null;
  const { passwordHash } = await hashPassword(password, admin.passwordSalt);
  const left = Buffer.from(passwordHash, 'hex');
  const right = Buffer.from(admin.passwordHash, 'hex');
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  return { username: admin.username, email: admin.email };
}

export async function collectionNames() {
  const { database } = await store();
  const names = (await database.listCollections({}, { nameOnly: true }).toArray()).map((item) => item.name);
  return names.filter((name) => name === 'admins' || name === 'products' || name === 'orders').sort();
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function text(value: unknown, label: string) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} is required`);
  }
  return value.trim();
}

function money(value: unknown, label: string) {
  const amount = Number(value);
  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error(`${label} must be a whole number of shillings`);
  }
  return amount;
}

function stringList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    .map((item) => item.trim());
}

function specMap(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const specs: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string' && key.trim()) specs[key.trim()] = entry.trim();
  }
  return specs;
}

export type ProductInput = Partial<Product> & { compareAtPrice?: number | null };

export function normalizeProduct(input: ProductInput, current?: Product): Product {
  const name = text(input.name ?? current?.name, 'Name');
  const visual = (input.visual ?? current?.visual) as Visual;
  if (!visuals.has(visual)) throw new Error('Choose a valid product artwork');
  const requestedSlug = typeof input.slug === 'string' && input.slug.trim() ? slugify(input.slug) : '';
  const slug = requestedSlug || current?.slug || slugify(name);
  if (!slug) throw new Error('Slug is required');
  const compare = input.compareAtPrice === null ? undefined : (input.compareAtPrice ?? current?.compareAtPrice);
  const badgeValue = input.badge === undefined ? current?.badge : input.badge;
  return {
    id: current?.id ?? (typeof input.id === 'string' && input.id.trim() ? input.id.trim() : `p${Date.now().toString(36)}`),
    slug,
    name,
    brand: text(input.brand ?? current?.brand, 'Brand'),
    category: text(input.category ?? current?.category, 'Category'),
    categorySlug: slugify(text(input.categorySlug ?? current?.categorySlug, 'Category slug')),
    price: money(input.price ?? current?.price, 'Price'),
    ...(compare == null || compare === 0 ? {} : { compareAtPrice: money(compare, 'Compare-at price') }),
    description: text(input.description ?? current?.description, 'Description'),
    shortDescription: text(input.shortDescription ?? current?.shortDescription, 'Short description'),
    stockQuantity: money(input.stockQuantity ?? current?.stockQuantity, 'Stock'),
    ...(badgeValue && String(badgeValue).trim() ? { badge: String(badgeValue).trim() } : {}),
    features: input.features ? stringList(input.features) : (current?.features ?? []),
    specifications: input.specifications ? specMap(input.specifications) : (current?.specifications ?? {}),
    keywords: input.keywords ? stringList(input.keywords) : (current?.keywords ?? []),
    isFeatured: Boolean(input.isFeatured ?? current?.isFeatured),
    isBestSeller: Boolean(input.isBestSeller ?? current?.isBestSeller),
    isNew: Boolean(input.isNew ?? current?.isNew),
    isDeal: Boolean(input.isDeal ?? current?.isDeal),
    visual,
    ...((input.image ?? current?.image) ? { image: String(input.image ?? current?.image) } : {}),
  };
}

async function writeProduct(product: Product) {
  const { products } = await store();
  const taken = await products.findOne({ slug: product.slug, _id: { $ne: product.id } });
  if (taken) throw new Error('Another product already uses that slug');
  const doc: ProductDoc = { ...product, _id: product.id };
  await products.replaceOne({ _id: product.id }, doc, { upsert: true });
  invalidateProductCache();
}

export async function listProducts() {
  const cached = getCachedProductList();
  if (cached) return cached;

  const { products } = await store();
  const docs = await products.find().sort({ name: 1 }).collation({ locale: 'en', strength: 2 }).toArray();
  const list = docs.map((doc) => fromProduct(doc)!);
  setCachedProductList(list);
  return list;
}

export async function findProduct(key: string) {
  const { products } = await store();
  const doc = await products.findOne({ $or: [{ _id: key }, { id: key }, { slug: key }] });
  return fromProduct(doc);
}

export async function saveProduct(input: ProductInput, id?: string) {
  const current = id ? await findProduct(id) : null;
  if (id && (!current || current.id !== id)) return null;
  const product = normalizeProduct(id ? { ...input, id } : input, current ?? undefined);
  await writeProduct(product);
  return findProduct(product.id);
}

export async function removeProduct(id: string) {
  const { products } = await store();
  const result = await products.deleteOne({ _id: id });
  if (result.deletedCount > 0) invalidateProductCache();
  return result.deletedCount > 0;
}

export async function listOrders() {
  const { orders } = await store();
  const docs = await orders.find().sort({ createdAt: -1 }).toArray();
  return docs.map((doc) => fromOrder(doc)!);
}

export async function findOrder(id: string) {
  const { orders } = await store();
  return fromOrder(await orders.findOne({ _id: id }));
}

type CheckoutInput = {
  customer?: unknown;
  phone?: unknown;
  email?: unknown;
  delivery?: unknown;
  county?: unknown;
  town?: unknown;
  address?: unknown;
  payment?: unknown;
  items?: unknown;
};

export async function placeOrder(input: CheckoutInput) {
  const customer = text(input.customer, 'Name');
  const phone = text(input.phone, 'Phone');
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const delivery = text(input.delivery, 'Delivery method');
  const county = typeof input.county === 'string' ? input.county.trim() : '';
  const town = typeof input.town === 'string' ? input.town.trim() : '';
  const address = typeof input.address === 'string' ? input.address.trim() : '';
  const payment = text(input.payment, 'Payment preference');
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error('Add at least one product');
  }

  const quantities = new Map<string, number>();
  for (const item of input.items) {
    if (!item || typeof item !== 'object') throw new Error('Each item needs a product');
    const productId = text((item as { productId?: unknown }).productId, 'Product');
    const quantity = Number((item as { quantity?: unknown }).quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new Error('Quantity must be between 1 and 99');
    }
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }

  const priced: OrderItem[] = [];
  for (const [productId, quantity] of quantities) {
    const product = await findProduct(productId);
    if (!product || product.id !== productId) throw new Error('A product in this order is no longer available');
    if (product.stockQuantity < quantity) throw new Error(`${product.name} does not have enough stock`);
    priced.push({ productId, name: product.name, quantity, price: product.price });
  }

  const subtotal = priced.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 25000 ? 0 : 350;
  const order: Order = {
    id: `ZT-${Math.floor(23000 + Math.random() * 70000)}`,
    customer,
    phone,
    email,
    delivery,
    county,
    town,
    address,
    payment,
    items: priced,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: 'Order placed',
    createdAt: new Date().toISOString(),
  };

  const { client, products, orders } = await store();
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      await reserveStock(products, priced, session);
      await orders.insertOne({ ...order, _id: order.id }, { session });
    });
  } finally {
    await session.endSession();
  }
  return order;
}

async function reserveStock(
  products: Collection<ProductDoc>,
  items: OrderItem[],
  session: ClientSession,
) {
  for (const item of items) {
    const updated = await products.findOneAndUpdate(
      { _id: item.productId, stockQuantity: { $gte: item.quantity } },
      { $inc: { stockQuantity: -item.quantity } },
      { session },
    );
    if (!updated) throw new Error(`Not enough stock for ${item.name}`);
  }
}

export async function updateOrderStatus(id: string, status: string) {
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    throw new Error('Choose a valid order status');
  }
  const { orders } = await store();
  const result = await orders.updateOne({ _id: id }, { $set: { status } });
  if (result.matchedCount !== 1) return null;
  return findOrder(id);
}
