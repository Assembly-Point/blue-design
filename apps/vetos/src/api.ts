import { ApiError, createApiCall } from '@apds/core';
import {
  type Decision,
  type PostVetos,
  PostVetosSchema,
  VetosResponseSchema,
} from '@apds/variants/schemas';

const URL_VETOS = '/design/api/vetos';

const call = createApiCall('');

/** True when the Worker refused a write because nobody (or a non-admin) is signed in. */
export const isAuthError = (e: unknown): boolean =>
  e instanceof ApiError && (e.status === 401 || e.status === 403);

/** Typed client for GET /design/api/vetos. Throws on a network or schema failure. */
export async function fetchVetos(): Promise<Decision[]> {
  return VetosResponseSchema.parse(await call<unknown>(URL_VETOS)).decisions;
}

/** Typed client for POST /design/api/vetos. Sends in chunks the Worker accepts (500 max). */
export async function postVetos(decisions: Decision[]): Promise<void> {
  for (let i = 0; i < decisions.length; i += 500) {
    const body: PostVetos = PostVetosSchema.parse({ decisions: decisions.slice(i, i + 500) });
    await call(URL_VETOS, { method: 'POST', json: body });
  }
}
