/**
 * shortcutStore.ts: keyboard shortcuts the person can rebind, saved in the browser.
 *
 * Context: each action has a default binding ("Ctrl+K"); a saved binding wins, and reset removes it.
 * Saved under the apds: prefix, so Settings > Data wipes it with the rest.
 * Gotcha: matchesShortcut reads the store at call time, so a global listener never re-subscribes.
 * Ctrl and Cmd are the same key here (Cmd+K on a Mac), so one binding works on every system.
 */
import { localAdapter } from '@apds/core/storage';
import { useSyncExternalStore } from 'react';

export type ShortcutAction = 'palette';

export const SHORTCUT_DEFAULTS: Record<ShortcutAction, string> = { palette: 'Ctrl+K' };
export const SHORTCUT_ACTIONS = Object.keys(SHORTCUT_DEFAULTS) as ShortcutAction[];

const KEY_PREFIX = 'apds:shortcuts:';
const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta']);

type Saved = Partial<Record<ShortcutAction, string>>;

/** One profile's bindings and when they last changed (newest wins when syncing). */
export interface StoredBindings {
  updatedAt: number;
  bindings: Saved;
}

const EMPTY: StoredBindings = { updatedAt: 0, bindings: {} };

function keyFor(id: string): string {
  return `${KEY_PREFIX}${id}`;
}

function readStored(id: string): StoredBindings {
  try {
    const raw = localAdapter().getItem(keyFor(id));
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== 'object' || !('bindings' in value)) return EMPTY;
    const v = value as StoredBindings;
    return { updatedAt: Number(v.updatedAt) || 0, bindings: v.bindings ?? {} };
  } catch {
    return EMPTY;
  }
}

/** The profile whose bindings are live; bindings are remembered per profile id. */
let profileId = 'default';
let updatedAt = 0;
let state: Saved = readStored(profileId).bindings;
/** Bindings before the last reset, so the reset can be undone (one step). */
let beforeReset: Saved | null = null;
const subs = new Set<() => void>();

function persist(): void {
  try {
    localAdapter().setItem(keyFor(profileId), JSON.stringify({ updatedAt, bindings: state }));
  } catch {
    // Storage full or blocked: the binding still works for this visit.
  }
}

function write(next: Saved): void {
  state = next;
  updatedAt = Date.now();
  persist();
  for (const fn of subs) fn();
}

/** Switches to another profile's bindings. Called by the profile store with its profile id. */
export function setShortcutProfile(id: string): void {
  if (id === profileId) return;
  const stored = readStored(id);
  profileId = id;
  beforeReset = null;
  state = stored.bindings;
  updatedAt = stored.updatedAt;
  for (const fn of subs) fn();
}

/** The live profile's bindings with their change time, for sync. */
export function getStoredBindings(): StoredBindings {
  return { updatedAt, bindings: state };
}

/** Takes bindings from another device (already newer). Does not count as a local change. */
export function applyStoredBindings(stored: StoredBindings): void {
  beforeReset = null;
  state = stored.bindings;
  updatedAt = stored.updatedAt;
  persist();
  for (const fn of subs) fn();
}

export function getShortcut(action: ShortcutAction): string {
  return state[action] ?? SHORTCUT_DEFAULTS[action];
}

export function isShortcutCustom(action: ShortcutAction): boolean {
  return state[action] !== undefined;
}

export function setShortcut(action: ShortcutAction, binding: string): void {
  beforeReset = null;
  write({ ...state, [action]: binding });
}

/** Reset one action, or every action when called without one. Undoable until the next change. */
export function resetShortcut(action?: ShortcutAction): void {
  const prev = state;
  const next: Saved = {};
  if (action)
    for (const key of SHORTCUT_ACTIONS) if (key !== action && prev[key]) next[key] = prev[key];
  if (action && prev[action] === undefined) return;
  beforeReset = prev;
  write(next);
}

/** Put back the bindings from before the last reset. */
export function undoShortcutReset(): void {
  if (!beforeReset) return;
  const prev = beforeReset;
  beforeReset = null;
  write(prev);
}

export function useCanUndoShortcutReset(): boolean {
  useShortcuts();
  return beforeReset !== null;
}

/** "Ctrl+Shift+K" from a key event, or null while only a modifier is held. */
export function bindingFromEvent(e: KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null;
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
  return parts.join('+');
}

export function matchesShortcut(e: KeyboardEvent, action: ShortcutAction): boolean {
  return bindingFromEvent(e) === getShortcut(action);
}

export function useShortcuts(): Saved {
  return useSyncExternalStore(
    (fn) => {
      subs.add(fn);
      return () => void subs.delete(fn);
    },
    () => state,
  );
}
