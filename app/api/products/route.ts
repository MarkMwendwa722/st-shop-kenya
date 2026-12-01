import { apiError, json, options, requireAdmin } from '@/lib/server/api';
import { connect, listProducts, saveProduct, type ProductInput } from '@/lib/server/db';

/** Allow Vercel CDN to keep the public catalogue warm without Redis. */
export const revalidate = 60;

export function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  try {
    await connect();
    const response = json(request, 200, await listProducts());
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return response;
  } catch (error) {
    return apiError(request, error);
  }
}

export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    await connect();
    const body = (await request.json()) as ProductInput;
    return json(request, 201, await saveProduct(body));
  } catch (error) {
    return apiError(request, error);
  }
}
