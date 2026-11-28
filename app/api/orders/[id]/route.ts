import { apiError, json, options, requireAdmin } from '@/lib/server/api';
import { connect, findOrder, updateOrderStatus } from '@/lib/server/db';

type Params = { params: Promise<{ id: string }> };

export function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request, { params }: Params) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    await connect();
    const { id } = await params;
    const order = await findOrder(decodeURIComponent(id));
    if (!order) return json(request, 404, { error: 'Order not found' });
    return json(request, 200, order);
  } catch (error) {
    return apiError(request, error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    await connect();
    const { id } = await params;
    const body = (await request.json()) as { status?: unknown };
    if (typeof body.status !== 'string') throw new Error('Choose a valid order status');
    const updated = await updateOrderStatus(decodeURIComponent(id), body.status);
    if (!updated) return json(request, 404, { error: 'Order not found' });
    return json(request, 200, updated);
  } catch (error) {
    return apiError(request, error);
  }
}
