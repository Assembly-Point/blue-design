/**
 * heldKeys.ts: which keys the person is holding down right now, so Kbd can light them up.
 *
 * One pair of window listeners serves every Kbd on the page. Names are the display parts of
 * comboParts ("Ctrl", "Shift", "K", "↑"), so a key cap only has to look its own text up.
 * Gotcha: a browser sends no keyup when focus leaves, nor (on macOS) for keys released while ⌘ is
 * down, so blur and a ⌘ release both drop everything.
 */
import { useSyncExternalStore } from 'react';
import { comboParts, isMac } from './shortcuts';

const NONE: ReadonlySet<string> = new Set();
let held = NONE;
const listeners = new Set<() => void>();

/** The display part for a key event, the same text a Kbd shows for that key. */
export function keyPart(e: { key: string; code?: string; altKey?: boolean }, mac = isMac()) {
  if (e.key === 'Control') return 'Ctrl';
  if (e.key === 'Meta') return mac ? '⌘' : 'Meta';
  if (e.key === 'Alt') return mac ? '⌥' : 'Alt';
  if (e.key === 'Shift') return mac ? '⇧' : 'Shift';
  if (e.key === ' ') return 'Space';
  if (e.key === '+') return '+';
  // ⌥ on a Mac turns letters into other characters; the physical key still names the shortcut.
  if (mac && e.altKey && e.code?.startsWith('Key')) return e.code.slice(3);
  return comboParts(e.key, mac)[0] ?? e.key;
}

function set(next: ReadonlySet<string>) {
  held = next;
  for (const l of listeners) l();
}
const down = (e: KeyboardEvent) => {
  const part = keyPart(e);
  if (!held.has(part)) set(new Set(held).add(part));
};
const up = (e: KeyboardEvent) => {
  if (e.key === 'Meta') return set(NONE);
  const part = keyPart(e);
  if (!held.has(part)) return;
  const next = new Set(held);
  next.delete(part);
  set(next);
};
const drop = () => set(NONE);

function subscribe(l: () => void) {
  if (!listeners.size) {
    // Capture phase: a dialog that stops propagation must not leave a cap stuck.
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', drop);
  }
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (listeners.size) return;
    window.removeEventListener('keydown', down, true);
    window.removeEventListener('keyup', up, true);
    window.removeEventListener('blur', drop);
    held = NONE;
  };
}

export const useHeldKeys = () =>
  useSyncExternalStore(
    subscribe,
    () => held,
    () => NONE,
  );
