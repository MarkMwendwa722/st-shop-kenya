import { apiError, json, options } from '@/lib/server/api';
import { collectionNames, connect } from '@/lib/server/db';

export function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  try {
    await connect();
    return json(request, 200, { ok: true, collections: await collectionNames() });
  } catch (error) {
    return apiError(request, error);
  }
}
