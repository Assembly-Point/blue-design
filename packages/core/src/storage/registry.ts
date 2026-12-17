/**
 * registry.ts: every stored key is declared once, so export-all and delete-all can cover it
 *
 * registerKey({ key, version, schema, migrate, exportable, label }) returns a handle with get/set/remove/
 * subscribe. The registry lists what the app stores (listKeys), which is what the shell data dialogs walk,
 * so a newly registered key is exported and deleted with no further code.
 * Formats: 'envelope' stores {v, data} (default), 'json' stores the bare JSON, 'string' stores the bare string.
 * The bare formats keep data written before the registry existed (locale, theme, split sizes) readable:
 * anything that fails the schema or is an older version goes through `migrate(old, oldVersion)`, where
 * oldVersion is 0 for data that never had a version.
 */

import { adapterKeys, localAdapter, type StorageAdapter, sessionAdapter } from './adapters';
import { notifyKey, watchKey } from './events';

/** What a Zod schema offers us. Any zod schema fits. */
export interface SchemaLike<T> {
  safeParse(v: unknown): { success: true; data: T } | { success: false };
}

export type StoredFormat = 'envelope' | 'json' | 'string';

export interface KeyDef<T> {
  /** Storage key, or the key prefix of a family when `prefix` is true. */
  key: string;
  version: number;
  /** Zod schema of the stored value. Values that fail it are migrated or replaced by the fallback. */
  schema?: SchemaLike<T>;
  fallback: T;
  /** Turn older data (oldVersion 0 when it had no version) into the current shape, or null to drop it. */
  migrate?: (old: unknown, oldVersion: number) => unknown;
  /** Included in "export all my data" (default true). Deleting always covers the key. */
  exportable?: boolean;
  /** Human name shown in the export file and the delete confirmation. */
  label: string;
  format?: StoredFormat;
  /** `key` is a prefix: one entry per id, reached with handle.at(id). */
  prefix?: boolean;
  /** Older key names to read once when `key` holds nothing; their data goes through `migrate` at version 0. */
  legacyKeys?: readonly string[];
  area?: 'local' | 'session';
}

export interface StoredKey<T> {
  readonly key: string;
  get(adapter?: StorageAdapter): T;
  /** False when the value failed the schema or could not reach durable storage (it is still kept in memory). */
  set(value: T, adapter?: StorageAdapter): boolean;
  update(fn: (current: T) => T, adapter?: StorageAdapter): boolean;
  remove(adapter?: StorageAdapter): void;
  /** Fires on this tab's writes and, through the storage event, on other tabs'. Returns the unsubscribe. */
  subscribe(fn: (value: T, remote: boolean) => void): () => void;
  /** Family member: a key registered with `prefix: true` plus an id. */
  at(suffix: string): StoredKey<T>;
}

export interface RegisteredKey {
  key: string;
  prefix: boolean;
  label: string;
  version: number;
  exportable: boolean;
  area: 'local' | 'session';
}

const registry = new Map<string, RegisteredKey>();

export function listKeys(): RegisteredKey[] {
  return [...registry.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** Test helper: forget every registration. */
export function clearRegistry(): void {
  registry.clear();
}

function areaAdapter(area: 'local' | 'session'): StorageAdapter {
  return area === 'session' ? sessionAdapter() : localAdapter();
}

function parseJson(raw: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false };
  }
}

interface Candidate {
  data: unknown;
  version: number;
}

function candidateOf(raw: string, def: KeyDef<unknown>): Candidate | null {
  const format = def.format ?? 'envelope';
  if (format === 'string') return { data: raw, version: def.version };
  const parsed = parseJson(raw);
  if (format === 'json') {
    return parsed.ok ? { data: parsed.value, version: def.version } : { data: raw, version: 0 };
  }
  if (!parsed.ok) return { data: raw, version: 0 };
  const v = parsed.value as { v?: unknown; data?: unknown } | null;
  if (v && typeof v === 'object' && typeof v.v === 'number' && 'data' in v)
    return { data: v.data, version: v.v };
  return { data: parsed.value, version: 0 }; // written before it had an envelope
}

/** Decode stored text to the current shape: validate, migrate, or fall back. Never throws. */
function decode<T>(raw: string | null, def: KeyDef<T>): { value: T; migrated: boolean } | null {
  if (raw === null || raw === '') return null;
  const cand = candidateOf(raw, def as KeyDef<unknown>);
  if (!cand) return null;
  const valid = (x: unknown): { ok: true; value: T } | { ok: false } => {
    if (!def.schema) return { ok: true, value: x as T };
    const r = def.schema.safeParse(x);
    return r.success ? { ok: true, value: r.data } : { ok: false };
  };
  if (cand.version === def.version) {
    const ok = valid(cand.data);
    if (ok.ok) return { value: ok.value, migrated: false };
  }
  if (cand.version > def.version) return null; // written by a newer build: leave it alone
  try {
    const from = (def.format ?? 'envelope') === 'envelope' ? cand.version : 0;
    const moved = def.migrate?.(cand.data, from);
    if (moved !== undefined && moved !== null) {
      const ok = valid(moved);
      if (ok.ok) return { value: ok.value, migrated: true };
    }
  } catch {
    // a broken migration must not break loading
  }
  return null;
}

function encode<T>(value: T, def: KeyDef<T>): string {
  const format = def.format ?? 'envelope';
  if (format === 'string') return String(value);
  if (format === 'json') return JSON.stringify(value);
  return JSON.stringify({ v: def.version, data: value });
}

function makeHandle<T>(def: KeyDef<T>, fullKey: string, isFamily: boolean): StoredKey<T> {
  const adapterFor = (a?: StorageAdapter) => a ?? areaAdapter(def.area ?? 'local');
  const read = (adapter: StorageAdapter): T => {
    try {
      const own = decode(adapter.getItem(fullKey), def);
      if (own) {
        if (own.migrated) write(adapter, own.value);
        return own.value;
      }
      for (const legacy of def.legacyKeys ?? []) {
        const old = adapter.getItem(legacy);
        if (old === null) continue;
        const moved = decode(old, {
          ...def,
          key: legacy,
          version: def.version,
          format: def.format,
        });
        if (moved) {
          write(adapter, moved.value);
          return moved.value;
        }
      }
    } catch {
      // unreadable storage: fall through
    }
    return def.fallback;
  };
  const write = (adapter: StorageAdapter, value: T): boolean => {
    if (def.schema && !def.schema.safeParse(value).success) return false;
    try {
      const ok = adapter.setItem(fullKey, encode(value, def)) !== false;
      notifyKey(fullKey);
      return ok;
    } catch {
      return false;
    }
  };
  return {
    key: fullKey,
    get: (a) => read(adapterFor(a)),
    set: (value, a) => write(adapterFor(a), value),
    update(fn, a) {
      const ad = adapterFor(a);
      return write(ad, fn(read(ad)));
    },
    remove(a) {
      try {
        adapterFor(a).removeItem(fullKey);
      } catch {
        // ignore
      }
      notifyKey(fullKey);
    },
    subscribe: (fn) => watchKey(fullKey, (c) => fn(read(adapterFor()), c.remote)),
    at(suffix) {
      if (!def.prefix || isFamily) throw new Error(`${def.key} is not a key family`);
      return makeHandle({ ...def, prefix: false }, def.key + suffix, true);
    },
  };
}

/** Declare a stored key. Safe to call again for the same key (hot reload): the latest declaration wins. */
export function registerKey<T>(def: KeyDef<T>): StoredKey<T> {
  registry.set(def.key, {
    key: def.key,
    prefix: def.prefix === true,
    label: def.label,
    version: def.version,
    exportable: def.exportable !== false,
    area: def.area ?? 'local',
  });
  return makeHandle(def, def.key, false);
}

/** Actual stored keys of one registration (the key itself, or every entry of a family). */
export function storedKeysOf(reg: RegisteredKey, adapter: StorageAdapter): string[] {
  return adapterKeys(adapter).filter((k) => (reg.prefix ? k.startsWith(reg.key) : k === reg.key));
}

export function adapterOf(reg: RegisteredKey, override?: StorageAdapter): StorageAdapter {
  return override ?? areaAdapter(reg.area);
}
