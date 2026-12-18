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
import { setShortcutProfile } from '../shortcutStore';

/** Shown before anyone edits the profile. A brand, so it reads the same in fr and en. */
const FALLBACK: Profile = { name: 'APDS', color: '#2f81f7' };

const store = localAdapter();
let state: ProfileData = loadProfile(store, FALLBACK);
let before: ProfileData | null = null;
const subs = new Set<() => void>();

/** Stable id for a profile's per-person settings (shortcuts): its name, slugged. */
export function profileIdOf(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'default'
  );
}

setShortcutProfile(profileIdOf(state.profile.name));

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
  setShortcutProfile(profileIdOf(state.profile.name));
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

/** The live profile data, for an undo saved across a reload. */
export function getProfileData(): ProfileData {
  return state;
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
