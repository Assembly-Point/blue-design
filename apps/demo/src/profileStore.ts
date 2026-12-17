/**
 * profileStore.ts: the demo's profile and preferences, kept in localStorage and shared by React.
 *
 * Context: the profile section of the Settings window edits the name, colour and preferences.
 * Every change is saved at once, and the last change can be undone (one step, like the rest of APDS).
 * Gotcha: the module reads localStorage on import; the rules (update, reset) come from @apds/systems.
 */
import {
  type Preferences,
  type Profile,
  type ProfileData,
  loadProfile,
  resetPreferences,
  saveProfile,
  updatePreferences,
  updateProfile,
} from '@apds/systems';
import { useSyncExternalStore } from 'react';

/** Shown before anyone edits the profile. A brand, so it reads the same in fr and en. */
const FALLBACK: Profile = { name: 'APDS', color: '#2f81f7' };

function memoryStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}

const store = typeof localStorage === 'undefined' ? memoryStore() : localStorage;
let state: ProfileData = loadProfile(store, FALLBACK);
let before: ProfileData | null = null;
const subs = new Set<() => void>();

function commit(next: ProfileData, remember = true): void {
  if (remember) before = state;
  state = next;
  saveProfile(store, state);
  for (const fn of subs) fn();
}

const subscribe = (fn: () => void) => {
  subs.add(fn);
  return () => void subs.delete(fn);
};

/** Returns false when the name is rejected; the old profile is kept. */
export function editProfile(patch: Partial<Profile>): boolean {
  const r = updateProfile(state, patch);
  if (r.ok) commit(r.data);
  return r.ok;
}

export function setPreferences(patch: Partial<Preferences>): void {
  commit(updatePreferences(state, patch));
}

export function resetProfilePreferences(): void {
  commit(resetPreferences(state));
}

/** Undo the last change. Only one step is kept. */
export function undoProfile(): void {
  if (!before) return;
  const prev = before;
  before = null;
  commit(prev, false);
}

export function useProfileData(): ProfileData {
  return useSyncExternalStore(subscribe, () => state);
}

export function useCanUndo(): boolean {
  return useSyncExternalStore(subscribe, () => before !== null);
}
