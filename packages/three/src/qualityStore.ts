/**
 * qualityStore.ts: the page-wide quality state that every 3D scene shares.
 *
 * Where it lives: packages/three, the live layer over qualityPrefs.ts. Scene.tsx and QualityPanel.tsx
 * both read and write it, so one choice applies to every 3D view on the page.
 *
 * What it gives you: getQualityState() and setQualityPrefs(patch) are the read and write calls. The
 * store also remembers an automatic downgrade (applyAutoDowngrade) and lets the person take it back
 * with undoAutoDowngrade(). resetQualityStore() is for tests. React components subscribe through
 * useSyncExternalStore, so they update without a reload.
 *
 * Worth knowing: the automatic downgrade is always reversible. Any manual choice the person makes
 * overrides it, and that choice is kept after a reload.
 */
import { useSyncExternalStore } from 'react';
import { downgrade, type QualityTier } from './quality';
import {
  DEFAULT_PREFS,
  PREFS_KEY,
  parseStored,
  type QualityPrefs,
  serializePrefs,
} from './qualityPrefs';

export interface QualityState {
  prefs: QualityPrefs;
  /** Tier forced by the fps advisor, or null. */
  autoTier: QualityTier | null;
  /** Tier to restore on Undo. */
  undoTier: QualityTier | null;
}

let state: QualityState = { prefs: DEFAULT_PREFS, autoTier: null, undoTier: null };
let loaded = false;
const listeners = new Set<() => void>();

function emit(next: QualityState) {
  state = next;
  for (const l of listeners) l();
}

function load() {
  if (loaded) return;
  loaded = true;
  if (typeof localStorage === 'undefined') return;
  try {
    state = { ...state, prefs: parseStored(localStorage.getItem(PREFS_KEY)) };
  } catch {
    /* storage blocked: keep defaults */
  }
}

export function getQualityState(): QualityState {
  load();
  return state;
}

export function setQualityPrefs(patch: Partial<QualityPrefs>): void {
  load();
  const prefs = { ...state.prefs, ...patch };
  try {
    localStorage.setItem(PREFS_KEY, serializePrefs(prefs));
  } catch {
    /* quota or blocked: still apply for this page */
  }
  // A manual choice ends any automatic downgrade.
  emit({ prefs, autoTier: null, undoTier: null });
}

/** Called by the fps advisor: step one tier below `current`. Returns the new tier. */
export function applyAutoDowngrade(current: QualityTier): QualityTier {
  load();
  const next = downgrade(current);
  emit({ ...state, autoTier: next, undoTier: current });
  return next;
}

export function undoAutoDowngrade(): void {
  load();
  emit({ ...state, autoTier: null, undoTier: null });
}

export function resetQualityStore(): void {
  loaded = true;
  state = { prefs: DEFAULT_PREFS, autoTier: null, undoTier: null };
  for (const l of listeners) l();
}

export function useQualityState(): QualityState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getQualityState,
    () => state,
  );
}
