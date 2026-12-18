/**
 * storage.ts: remembers the person's performance choice between visits
 * The choice of auto, full, balanced or economy, and the effect toggles, must survive a reload.
 * Everything is stored under one localStorage key (STORAGE_KEY) with a version number (STORAGE_VERSION).
 * parseStored accepts anything and falls back to the defaults, so a corrupted or old value never breaks the page.
 * readStored and writeStored accept a null storage, which is how private mode and tests run without a browser store.
 * Bump the version when the shape changes, and keep old fields readable, so a returning visitor does not lose their setting.
 */

import { registerKey } from '@blue-design/core/storage';
import { DEFAULT_EFFECTS, EFFECT_KEYS, type EffectToggles, MODES, type PerfPref } from './types';

export const STORAGE_KEY = 'apds.adaptive';
export const STORAGE_VERSION = 1;

// Written by serializeStored (its own envelope), so the registry only needs to know it exists.
registerKey({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  label: 'Adaptive performance',
  fallback: null,
  format: 'json',
});

export interface Stored {
  pref: PerfPref;
  effects: EffectToggles;
}

export const DEFAULT_STORED: Stored = { pref: 'auto', effects: DEFAULT_EFFECTS };

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem?(k: string): void;
}

/** Garbage, another version or nothing give the defaults; unknown fields are dropped. */
export function parseStored(raw: string | null): Stored {
  if (!raw) return DEFAULT_STORED;
  try {
    const o = JSON.parse(raw) as { v?: number; pref?: unknown; effects?: Record<string, unknown> };
    if (o.v !== STORAGE_VERSION) return DEFAULT_STORED;
    const pref =
      o.pref === 'auto' || MODES.includes(o.pref as never) ? (o.pref as PerfPref) : 'auto';
    const effects = { ...DEFAULT_EFFECTS };
    for (const k of EFFECT_KEYS) if (typeof o.effects?.[k] === 'boolean') effects[k] = o.effects[k];
    return { pref, effects };
  } catch {
    return DEFAULT_STORED;
  }
}

export const serializeStored = (s: Stored): string =>
  JSON.stringify({ v: STORAGE_VERSION, pref: s.pref, effects: s.effects });

export function readStored(storage: StorageLike | null): Stored {
  try {
    return parseStored(storage?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return DEFAULT_STORED;
  }
}

export function writeStored(storage: StorageLike | null, s: Stored): void {
  try {
    storage?.setItem(STORAGE_KEY, serializeStored(s));
  } catch {
    /* blocked or full: the choice still applies to this page */
  }
}
