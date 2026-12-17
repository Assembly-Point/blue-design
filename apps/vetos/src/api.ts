import {
  type Decision,
  type PostVetos,
  PostVetosSchema,
  VetosResponseSchema,
} from '@apds/variants/schemas';

const URL_VETOS = '/design/api/vetos';

/**
 * api.ts: the two network calls Vetos makes to save and load decisions, typed and checked.
 *
 * Where it lives: apps/vetos/src, called only by store.ts (pull and flush). The server side is the
 * Worker route /design/api/vetos (see worker/).
 * Problem: decisions must reach the server and come back on another device, but the page must
 * never trust a response it has not checked, and must not send one huge request.
 * What it does: fetchVetos reads the saved decisions and validates them against the shared schema.
 * postVetos sends them back in chunks of at most 500, the Worker's limit.
 * Gotcha: both calls throw on a network or schema failure. The store catches that, marks the
 * state offline, and keeps the local copy, so nothing is lost.
 */
/** Typed client for GET /design/api/vetos. Throws on a network or schema failure. */
export async function fetchVetos(): Promise<Decision[]> {
  const res = await fetch(URL_VETOS, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`GET vetos ${res.status}`);
  return VetosResponseSchema.parse(await res.json()).decisions;
}

/** Typed client for POST /design/api/vetos. Sends in chunks the Worker accepts (500 max). */
export async function postVetos(decisions: Decision[]): Promise<void> {
  for (let i = 0; i < decisions.length; i += 500) {
    const body: PostVetos = PostVetosSchema.parse({ decisions: decisions.slice(i, i + 500) });
    const res = await fetch(URL_VETOS, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`POST vetos ${res.status}`);
  }
}
