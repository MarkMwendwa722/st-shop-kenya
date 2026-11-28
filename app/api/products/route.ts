import { apiError, json, options, requireAdmin } from '@/lib/server/api';
import { connect, listProducts, saveProduct, type ProductInput } from '@/lib/server/db';

export function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  try {
    await connect();
    return json(request, 200, await listProducts());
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
