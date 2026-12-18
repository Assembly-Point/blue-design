/**
 * shortcutSync.ts: copies keyboard shortcut bindings to the signed-in account, so another device gets them.
 *
 * Context: the worker docs route (GET/PUT /docs/:id) keeps one document per account with id 'shortcuts'.
 * Its data is JSON: a map from profile id to { updatedAt, bindings }. For each profile the newest
 * updatedAt wins, on either side. Signed out (401) means the device copy is the only copy.
 * Gotcha: the worker only accepts a PUT whose updatedAt is newer than the stored document, so the
 * document time is always pushed past the one it was read with.
 */
import type { StoredBindings } from './shortcutStore';

export const SHORTCUTS_DOC_ID = 'shortcuts';

export type SyncStatus = 'signed-out' | 'same' | 'pulled' | 'pushed' | 'failed';

export interface SyncResult {
  status: SyncStatus;
  /** Set when status is 'pulled': apply these bindings on this device. */
  bindings?: StoredBindings;
}

/**
 * GET /auth/me answers 200 for everyone (signedIn false when nobody is signed in), so
 * "has data" is not "signed in". Only signedIn: true may trigger the account document calls.
 */
export function isSignedInMe(me: { signedIn: boolean } | undefined): boolean {
  return me?.signedIn === true;
}

/** Which side holds the newer bindings for one profile. */
export function newest(
  local: StoredBindings,
  remote?: StoredBindings,
): 'local' | 'remote' | 'same' {
  if (!remote) return local.updatedAt > 0 ? 'local' : 'same';
  if (remote.updatedAt > local.updatedAt) return 'remote';
  if (remote.updatedAt < local.updatedAt) return 'local';
  return 'same';
}

function parseMap(data: string): Record<string, StoredBindings> {
  try {
    const value: unknown = JSON.parse(data);
    return value && typeof value === 'object' ? (value as Record<string, StoredBindings>) : {};
  } catch {
    return {};
  }
}

/** Syncs one profile's bindings with the account's shortcuts document. */
export async function syncShortcuts(
  profileId: string,
  local: StoredBindings,
  deps: { fetch: typeof fetch; base: string },
): Promise<SyncResult> {
  const url = `${deps.base}/docs/${SHORTCUTS_DOC_ID}`;
  const get = await deps.fetch(url, { credentials: 'same-origin' });
  if (get.status === 401) return { status: 'signed-out' };
  if (!get.ok && get.status !== 404) return { status: 'failed' };

  let map: Record<string, StoredBindings> = {};
  let docUpdatedAt = 0;
  if (get.ok) {
    const doc = (await get.json()) as { data: string; updatedAt: number };
    map = parseMap(doc.data);
    docUpdatedAt = doc.updatedAt;
  }

  const remote = map[profileId];
  const side = newest(local, remote);
  if (side === 'same') return { status: 'same' };
  if (side === 'remote' && remote) return { status: 'pulled', bindings: remote };

  const put = await deps.fetch(url, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      id: SHORTCUTS_DOC_ID,
      name: 'Shortcuts',
      data: JSON.stringify({ ...map, [profileId]: local }),
      updatedAt: Math.max(Date.now(), docUpdatedAt + 1),
    }),
  });
  return { status: put.ok ? 'pushed' : 'failed' };
}
