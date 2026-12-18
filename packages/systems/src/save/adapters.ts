/**
 * adapters.ts: the concrete places a document can be saved to (this device, the Blue Design cloud, a fake for tests)
 *
 * Context: the save manager (manager.ts) knows nothing about where data really goes. It only talks to
 * SaveTarget objects (see types.ts). This file builds the three real ones, so each app wires them the
 * same way and tests can swap in a fake.
 * What it implements: createLocalTarget() stores each document in browser storage under a key with a
 * prefix; it has the lowest durability, so the status line names it last. createCloudTarget() sends the
 * document to the Worker API (PUT /docs/:id) and treats a 401 or 403 as "sign in again" (NeedsAccessError,
 * not a crash). createFakeTarget() is an in-memory place for demos and tests, with a delay you can set.
 * KeyValueStore is the minimal storage interface, so tests pass a plain object instead of localStorage.
 * Gotcha: the fetch can be injected, which is how the cloud target is tested without any network.
 */
import { NeedsAccessError, type SaveDoc, type SaveTarget } from './types';

export interface KeyValueStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

/** Browser storage target (localStorage by default, any KeyValueStore in tests). */
export function createLocalTarget(store: KeyValueStore, prefix = 'apds:save:'): SaveTarget {
  return {
    kind: 'local',
    label: 'This device',
    durability: 1,
    async save(doc) {
      store.setItem(prefix + doc.id, JSON.stringify(doc));
    },
    async load(id) {
      const raw = store.getItem(prefix + id);
      return raw ? (JSON.parse(raw) as SaveDoc) : null;
    },
  };
}

export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

/** Worker API target: PUT /docs/:id. 401/403 means the user must sign in again. */
export function createCloudTarget(opts: { baseUrl: string; fetcher?: Fetcher }): SaveTarget {
  const f: Fetcher = opts.fetcher ?? ((u, i) => fetch(u, i));
  return {
    kind: 'cloud',
    label: 'Cloud',
    durability: 2,
    async save(doc) {
      const res = await f(`${opts.baseUrl}/docs/${encodeURIComponent(doc.id)}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(doc),
      });
      if (res.status === 401 || res.status === 403) {
        throw new NeedsAccessError();
      }
      if (!res.ok) throw new Error(`Save failed: ${res.status}`);
    },
    async load(id) {
      const res = await f(`${opts.baseUrl}/docs/${encodeURIComponent(id)}`);
      return res.ok ? ((await res.json()) as SaveDoc) : null;
    },
  };
}

export interface FakeTarget extends SaveTarget {
  saved: SaveDoc[];
  failNext: Error | null;
}

/** In-memory target for demos and tests; set `failNext` to simulate an outage. */
export function createFakeTarget(
  kind: SaveTarget['kind'],
  durability: number,
  delayMs = 0,
): FakeTarget {
  const t: FakeTarget = {
    kind,
    label: kind,
    durability,
    saved: [],
    failNext: null,
    async save(doc) {
      if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
      if (t.failNext) {
        const e = t.failNext;
        t.failNext = null;
        throw e;
      }
      t.saved.push(doc);
    },
    async load(id) {
      return [...t.saved].reverse().find((d) => d.id === id) ?? null;
    },
  };
  return t;
}
