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
