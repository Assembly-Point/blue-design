/**
 * profileStore.ts: the demo's profile and preferences, kept in the storage adapter and shared by React.
 *
 * Context: the profile section of the Settings window edits the name, colour and preferences.
 * Every change is saved at once, and the last change can be undone (one step, like the rest of APDS).
 * Gotcha: the module reads the saved profile on import; the rules (update, reset) come from @apds/systems.
 */
import { localAdapter } from '@apds/core/storage';
import {
  loadProfile,
  type Preferences,
  type Profile,
  type ProfileData,
  resetPreferences,
  saveProfile,
  updatePreferences,
  updateProfile,
} from '@apds/systems';
import { recordChange } from '@apds/systems/history';
import { useSyncExternalStore } from 'react';

/** Shown before anyone edits the profile. A brand, so it reads the same in fr and en. */
const FALLBACK: Profile = { name: 'APDS', color: '#2f81f7' };

const store = localAdapter();
let state: ProfileData = loadProfile(store, FALLBACK);
let before: ProfileData | null = null;
const subs = new Set<() => void>();

function commit(next: ProfileData, remember = true): void {
  if (remember) {
    before = state;
    recordChange({
      who: 'device',
      type: 'settings',
      subject: 'profile',
      before: state,
      after: next,
    });
  }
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

/** Puts a saved profile back (History restore). The History page already logs the restore. */
export function restoreProfile(value: unknown): void {
  if (value && typeof value === 'object') commit(value as ProfileData, false);
}

export function useProfileData(): ProfileData {
  return useSyncExternalStore(subscribe, () => state);
}

export function useCanUndo(): boolean {
  return useSyncExternalStore(subscribe, () => before !== null);
}
