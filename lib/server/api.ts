import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

const sessionSecret = () => process.env.ADMIN_SESSION_SECRET ?? 'st-shop-session';

export function originAllowed(origin: string | null | undefined) {
  if (!origin) return false;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (/^https:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(origin)) return true;
  const allowed = process.env.ADMIN_ORIGIN ?? process.env.CORS_ORIGIN;
  return !!allowed && origin === allowed;
}

export function withCors(request: Request, response: NextResponse) {
  const origin = request.headers.get('origin');
  if (originAllowed(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin!);
    response.headers.set('Vary', 'Origin');
  }
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  return response;
}

export function json(
  request: Request,
  status: number,
  body: unknown,
  headers?: HeadersInit,
) {
  const response = NextResponse.json(body, { status, headers });
  return withCors(request, response);
}

export function options(request: Request) {
  return withCors(request, new NextResponse(null, { status: 204 }));
}

function sameText(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function signToken(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ sub: email, exp: Date.now() + 12 * 60 * 60 * 1000 }),
  ).toString('base64url');
  const signature = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function tokenValid(token: string) {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  if (!sameText(signature, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp?: unknown };
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function isAdmin(request: Request) {
  const header = request.headers.get('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  return tokenValid(token);
}

export function requireAdmin(request: Request) {
  if (isAdmin(request)) return null;
  return json(request, 401, { error: 'Sign in again to continue.' });
}

export function apiError(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : 'Something went wrong';
  const status = /stock|required|valid|slug|quantity|available|whole number|artwork|JSON|large|MONGODB_URI/i.test(
    message,
  )
    ? 400
    : 500;
  return json(request, status, { error: message });
}
