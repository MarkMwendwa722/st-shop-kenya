import { apiError, json, options, requireAdmin } from '@/lib/server/api';
import { connect, listOrders, placeOrder } from '@/lib/server/db';

export function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    await connect();
    return json(request, 200, await listOrders());
  } catch (error) {
    return apiError(request, error);
  }
}

export async function POST(request: Request) {
  try {
    await connect();
    const body = await request.json();
    return json(request, 201, await placeOrder(body));
  } catch (error) {
    return apiError(request, error);
  }
}
