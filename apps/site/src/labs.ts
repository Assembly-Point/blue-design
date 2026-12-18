/**
 * labs.ts: the two switches a visitor can flip on the wiki, experimental features and developer mode.
 *
 * Where it lives: apps/site/src. The pages are LabsSettings.tsx (/settings/experimental) and
 * DeveloperTools.tsx (/about/developer), and About.tsx holds the developer switch.
 * Problem: new features must ship behind a switch that is off by default, and developers need tools
 * that stay out of the way of normal visitors.
 * What it does: keeps the flags and the developer switches in one small store, remembered in
 * localStorage under one key, and exposes them to React through useLabs.
 * Gotcha: a flag only gates a feature that really exists. Add a flag here and check it in the code.
 */
import { localAdapter } from '@blue-design/core/storage';
import { useSyncExternalStore } from 'react';

/** Experimental features a visitor can switch on. Each one must gate a working feature. */
export const EXPERIMENTAL_FLAGS = [{ id: 'log-levels' }] as const;
export type FlagId = (typeof EXPERIMENTAL_FLAGS)[number]['id'];

export interface LabsState {
  flags: Record<string, boolean>;
  devMode: boolean;
  showIds: boolean;
}

const STORAGE_KEY = 'apds.labs';
/** Taps on the version line that unlock developer mode, like the Android build number. */
export const DEV_TAPS = 7;

const DEFAULT_STATE: LabsState = { flags: {}, devMode: false, showIds: false };

/** Reads the stored state. Anything missing or broken falls back to "all off". */
export function parseLabs(raw: string | null): LabsState {
  if (!raw) return DEFAULT_STATE;
  try {
    const data = JSON.parse(raw) as Partial<LabsState>;
    const flags: Record<string, boolean> = {};
    if (data.flags && typeof data.flags === 'object') {
      for (const [id, on] of Object.entries(data.flags)) flags[id] = on === true;
    }
    return { flags, devMode: data.devMode === true, showIds: data.showIds === true };
  } catch {
    return DEFAULT_STATE;
  }
}

function load(): LabsState {
  try {
    return parseLabs(localAdapter().getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_STATE;
  }
}

let state: LabsState = load();
const listeners = new Set<() => void>();

function update(patch: Partial<LabsState>): void {
  state = { ...state, ...patch };
  try {
    localAdapter().setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked: the switch still works for this visit.
  }
  for (const listener of listeners) listener();
}

export const getLabs = (): LabsState => state;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current switches; re-renders the caller when one changes. */
export function useLabs(): LabsState {
  return useSyncExternalStore(subscribe, getLabs, getLabs);
}

export function setFlag(id: FlagId, on: boolean): void {
  update({ flags: { ...state.flags, [id]: on } });
}

export function setDevMode(on: boolean): void {
  update({ devMode: on });
}

export function setShowIds(on: boolean): void {
  update({ showIds: on });
}
