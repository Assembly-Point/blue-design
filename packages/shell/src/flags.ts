/**
 * flags.ts: the app's feature switches (experimental features and developer tools), kept in the browser.
 *
 * Context: some features are not ready for everyone. The Experimental and Debug sections of Settings
 * let a person turn them on for themselves, and the app reads the same switches to decide what to show.
 * What it implements: Flags (experimental and developer, both off by default), getFlags (the current
 * values), setFlag (changes one switch, saves it in versioned storage and tells every listener) and
 * useFlags (a React hook that re-renders when a switch changes).
 * Gotcha: the switches are local to this browser. They are never sent to the server, so a flag
 * cannot be used to hide something from the server side.
 */
import { useCallback, useSyncExternalStore } from 'react';
import { loadVersioned, saveVersioned } from './storage';

const KEY = 'ap.flags';
const VERSION = 1;

export interface Flags {
  experimental: boolean;
  developer: boolean;
}
const DEFAULTS: Flags = { experimental: false, developer: false };

let state: Flags = { ...DEFAULTS, ...loadVersioned<Partial<Flags>>(KEY, VERSION, {}) };
const subs = new Set<() => void>();

export const getFlags = (): Flags => state;

export function setFlag(name: keyof Flags, value: boolean): void {
  state = { ...state, [name]: value };
  saveVersioned(KEY, VERSION, state);
  for (const s of subs) s();
}

const subscribe = (fn: () => void) => {
  subs.add(fn);
  return () => void subs.delete(fn);
};

export function useFlags(): [Flags, (name: keyof Flags, value: boolean) => void] {
  const f = useSyncExternalStore(subscribe, getFlags, getFlags);
  const set = useCallback((n: keyof Flags, v: boolean) => setFlag(n, v), []);
  return [f, set];
}
