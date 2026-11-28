import { apiError, json, options, signToken } from '@/lib/server/api';
import { connect, verifyAdmin } from '@/lib/server/db';

export function OPTIONS(request: Request) {
  return options(request);
}

export async function POST(request: Request) {
  try {
    await connect();
    const body = (await request.json().catch(() => ({}))) as { identity?: unknown; password?: unknown };
    const identity = typeof body.identity === 'string' ? body.identity.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const admin = await verifyAdmin(identity, password);
    if (!admin) return json(request, 401, { error: 'Those details do not match.' });
    return json(request, 200, { token: signToken(admin.email) });
  } catch (error) {
    return apiError(request, error);
  }
}
