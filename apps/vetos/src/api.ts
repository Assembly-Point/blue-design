import {
  type Decision,
  type PostVetos,
  PostVetosSchema,
  VetosResponseSchema,
} from '@apds/variants/schemas';

const URL_VETOS = '/design/api/vetos';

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
