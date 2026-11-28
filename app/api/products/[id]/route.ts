import { apiError, json, options, requireAdmin } from '@/lib/server/api';
import { connect, findProduct, removeProduct, saveProduct, type ProductInput } from '@/lib/server/db';

type Params = { params: Promise<{ id: string }> };

export function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request, { params }: Params) {
  try {
    await connect();
    const { id } = await params;
    const product = await findProduct(decodeURIComponent(id));
    if (!product) return json(request, 404, { error: 'Product not found' });
    return json(request, 200, product);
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
    const body = (await request.json()) as ProductInput;
    const saved = await saveProduct(body, decodeURIComponent(id));
    if (!saved) return json(request, 404, { error: 'Product not found' });
    return json(request, 200, saved);
  } catch (error) {
    return apiError(request, error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    await connect();
    const { id } = await params;
    if (!(await removeProduct(decodeURIComponent(id)))) {
      return json(request, 404, { error: 'Product not found' });
    }
    return json(request, 200, { ok: true });
  } catch (error) {
    return apiError(request, error);
  }
}
