/**
 * api.ts: the share builder's calls to /design/api/shares (publish, update, remove, read) and the public URL.
 * Where it lives: apps/site/src/share. The view sent is the chosen part of the task tree (pickTree), so a
 * reader never receives tasks that were not ticked.
 */
import { pickTree, type ShareTask, type ShareView } from '@blue-design/core/share';
import type { SavedView } from './store';

const API = '/design/api/shares';

export type ViewDraft = Pick<SavedView, 'title' | 'note' | 'chosen'>;

/** What the server stores for one link: only the ticked rows. */
export function snapshotOf(draft: ViewDraft, tasks: ShareTask[]) {
  return {
    title: draft.title.trim(),
    ...(draft.note?.trim() ? { note: draft.note.trim() } : {}),
    items: pickTree(tasks, new Set(draft.chosen)),
  };
}

export function publicUrl(id: string): string {
  return `${location.origin}/design/share?v=${encodeURIComponent(id)}`;
}

async function ok(res: Response): Promise<Response> {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

export async function publish(
  draft: ViewDraft,
  tasks: ShareTask[],
): Promise<{ id: string; key: string }> {
  const res = await ok(
    await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ view: snapshotOf(draft, tasks) }),
    }),
  );
  return res.json();
}

export async function republish(view: SavedView, tasks: ShareTask[]): Promise<void> {
  await ok(
    await fetch(`${API}/${encodeURIComponent(view.id)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'x-share-key': view.key },
      body: JSON.stringify({ view: snapshotOf(view, tasks) }),
    }),
  );
}

export async function unpublish(view: SavedView): Promise<void> {
  const res = await fetch(`${API}/${encodeURIComponent(view.id)}`, {
    method: 'DELETE',
    headers: { 'x-share-key': view.key },
  });
  // Already gone counts as done.
  if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
}

export type Loaded = { kind: 'ok'; view: ShareView } | { kind: 'missing' } | { kind: 'error' };

export async function load(id: string): Promise<Loaded> {
  try {
    const res = await fetch(`${API}/${encodeURIComponent(id)}`);
    if (res.status === 404) return { kind: 'missing' };
    if (!res.ok) return { kind: 'error' };
    const body = (await res.json()) as { view?: ShareView };
    return body.view && Array.isArray(body.view.items)
      ? { kind: 'ok', view: body.view }
      : { kind: 'error' };
  } catch {
    return { kind: 'error' };
  }
}
