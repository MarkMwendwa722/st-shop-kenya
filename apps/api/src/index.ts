import './env.ts';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import {
  collectionNames,
  connect,
  findOrder,
  findProduct,
  listOrders,
  listProducts,
  placeOrder,
  removeProduct,
  saveProduct,
  updateOrderStatus,
  verifyAdmin,
  type ProductInput,
} from './db.ts';

const port = Number(process.env.PORT ?? 4000);
const sessionSecret = process.env.ADMIN_SESSION_SECRET ?? 'st-shop-session';

function originAllowed(origin: string | undefined) {
  if (!origin) return false;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (/^https:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(origin)) return true;
  const allowed = process.env.ADMIN_ORIGIN ?? process.env.CORS_ORIGIN;
  return !!allowed && origin === allowed;
}

function applyCors(req: IncomingMessage, res: ServerResponse) {
  const origin = req.headers.origin;
  if (typeof origin === 'string' && originAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readJson(req: IncomingMessage) {
  return new Promise<unknown>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new Error('Request body is too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Request body must be JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sameText(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signToken(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ sub: email, exp: Date.now() + 12 * 60 * 60 * 1000 }),
  ).toString('base64url');
  const signature = createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function tokenValid(token: string) {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  if (!sameText(signature, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp?: unknown };
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

function isAdmin(req: IncomingMessage) {
  const header = req.headers.authorization;
  const token = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : '';
  return tokenValid(token);
}

function requireAdmin(req: IncomingMessage, res: ServerResponse) {
  if (isAdmin(req)) return true;
  send(res, 401, { error: 'Sign in again to continue.' });
  return false;
}

const server = createServer(async (req, res) => {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = req.method ?? 'GET';
  const parts = path.split('/').filter(Boolean);

  try {
    if (method === 'GET' && path === '/health') {
      send(res, 200, { ok: true, collections: await collectionNames() });
      return;
    }

    if (method === 'POST' && path === '/login') {
      const body = (await readJson(req)) as { identity?: unknown; password?: unknown };
      const identity = typeof body.identity === 'string' ? body.identity.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const admin = await verifyAdmin(identity, password);
      if (!admin) {
        send(res, 401, { error: 'Those details do not match.' });
        return;
      }
      send(res, 200, { token: signToken(admin.email) });
      return;
    }

    if (method === 'GET' && path === '/products') {
      send(res, 200, await listProducts());
      return;
    }

    if (parts[0] === 'products' && parts[1] && parts.length === 2) {
      const key = decodeURIComponent(parts[1]);
      if (method === 'GET') {
        const product = await findProduct(key);
        if (!product) {
          send(res, 404, { error: 'Product not found' });
          return;
        }
        send(res, 200, product);
        return;
      }
      if (!requireAdmin(req, res)) return;
      if (method === 'PATCH') {
        const saved = await saveProduct((await readJson(req)) as ProductInput, key);
        if (!saved) {
          send(res, 404, { error: 'Product not found' });
          return;
        }
        send(res, 200, saved);
        return;
      }
      if (method === 'DELETE') {
        if (!(await removeProduct(key))) {
          send(res, 404, { error: 'Product not found' });
          return;
        }
        send(res, 200, { ok: true });
        return;
      }
    }

    if (method === 'POST' && path === '/products') {
      if (!requireAdmin(req, res)) return;
      send(res, 201, await saveProduct((await readJson(req)) as ProductInput));
      return;
    }

    if (method === 'GET' && path === '/orders') {
      if (!requireAdmin(req, res)) return;
      send(res, 200, await listOrders());
      return;
    }

    if (method === 'POST' && path === '/orders') {
      send(res, 201, await placeOrder((await readJson(req)) as Parameters<typeof placeOrder>[0]));
      return;
    }

    if (parts[0] === 'orders' && parts[1] && parts.length === 2) {
      if (!requireAdmin(req, res)) return;
      const id = decodeURIComponent(parts[1]);
      if (method === 'GET') {
        const order = await findOrder(id);
        if (!order) {
          send(res, 404, { error: 'Order not found' });
          return;
        }
        send(res, 200, order);
        return;
      }
      if (method === 'PATCH') {
        const body = (await readJson(req)) as { status?: unknown };
        if (typeof body.status !== 'string') throw new Error('Choose a valid order status');
        const updated = await updateOrderStatus(id, body.status);
        if (!updated) {
          send(res, 404, { error: 'Order not found' });
          return;
        }
        send(res, 200, updated);
        return;
      }
    }

    send(res, 404, { error: 'Not found' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Something went wrong';
    const status = /stock|required|valid|slug|quantity|available|whole number|artwork|JSON|large/i.test(
      message,
    )
      ? 400
      : 500;
    send(res, status, { error: message });
  }
});

await connect();
const collections = await collectionNames();
server.listen(port, '0.0.0.0', () => {
  console.log(`ST SHOP API listening on http://localhost:${port}`);
  console.log(`MongoDB collections: ${collections.join(', ')}`);
});
