/**
 * versioned.ts: the older one-call helpers, kept so existing callers do not change
 *
 * They read and write a {v, data} envelope through the shared adapter, so quota and private-mode
 * handling is the same as for registered keys. New code should call registerKey() instead, which also
 * makes the key part of export-all and delete-all.
 */

import { localAdapter } from './adapters';

export function loadVersioned<T>(
  key: string,
  version: number,
  fallback: T,
  migrate?: (old: unknown, oldVersion: number) => T | null,
): T {
  try {
    const raw = localAdapter().getItem(key);
    if (!raw) return fallback;
    const env = JSON.parse(raw) as { v: number; data: unknown };
    if (env.v === version) return env.data as T;
    const moved = migrate?.(env.data, env.v);
    return moved ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveVersioned<T>(key: string, version: number, data: T): boolean {
  try {
    return localAdapter().setItem(key, JSON.stringify({ v: version, data })) !== false;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    localAdapter().removeItem(key);
  } catch {
    // ignore
  }
}
