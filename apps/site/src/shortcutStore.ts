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

const STORAGE_KEY = 'apds:shortcuts';
const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta']);

type Saved = Partial<Record<ShortcutAction, string>>;

function readSaved(): Saved {
  try {
    const raw = localAdapter().getItem(STORAGE_KEY);
    const value: unknown = raw ? JSON.parse(raw) : {};
    return value && typeof value === 'object' ? (value as Saved) : {};
  } catch {
    return {};
  }
}

let state: Saved = readSaved();
const subs = new Set<() => void>();

function write(next: Saved): void {
  state = next;
  try {
    localAdapter().setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the binding still works for this visit.
  }
  for (const fn of subs) fn();
}

export function getShortcut(action: ShortcutAction): string {
  return state[action] ?? SHORTCUT_DEFAULTS[action];
}

export function isShortcutCustom(action: ShortcutAction): boolean {
  return state[action] !== undefined;
}

export function setShortcut(action: ShortcutAction, binding: string): void {
  write({ ...state, [action]: binding });
}

/** Reset one action, or every action when called without one. */
export function resetShortcut(action?: ShortcutAction): void {
  if (!action) {
    write({});
    return;
  }
  const next = { ...state };
  delete next[action];
  write(next);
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
