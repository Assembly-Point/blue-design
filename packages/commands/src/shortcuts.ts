/**
 * shortcuts.ts: turns keyboard presses into canonical combos and maps them to commands
 *
 * Context: every APDS app offers the same keyboard shortcuts (Ctrl+K for the palette, Ctrl+Z for
 * undo) and lets people rebind them. Browsers report the same key in different ways (Ctrl on
 * Windows, Cmd on macOS, "Esc" or "Escape"), so this file first reduces every press to one spelling.
 * What it implements: normalizeCombo() writes any combo in the canonical order mod, alt, shift, key,
 * where "mod" stands for Ctrl or Cmd. eventToCombo() does the same for a real keyboard event, and
 * returns null for a bare modifier press. comboParts() splits a combo for display, and
 * findConflicts() reports two commands sharing one combo, which the rebind panel shows.
 * Gotcha: a shifted symbol such as "?" already carries its shift in the character, so "shift" is
 * not added in front of it.
 */
import { localAdapter, registerKey } from '@apds/core/storage';
import type { CommandRegistry } from './registry';

/** Canonical combo: modifiers in the order mod, alt, shift, then the lowercase key. "mod" is Ctrl or Cmd. */
export function normalizeCombo(combo: string): string {
  const parts = combo
    .toLowerCase()
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);
  const key =
    parts.filter((p) => !['mod', 'ctrl', 'cmd', 'meta', 'alt', 'shift'].includes(p))[0] ?? '+';
  const has = (...n: string[]) => parts.some((p) => n.includes(p));
  const out: string[] = [];
  if (has('mod', 'ctrl', 'cmd', 'meta')) out.push('mod');
  if (has('alt')) out.push('alt');
  if (has('shift') && !isSymbol(key)) out.push('shift');
  out.push(key === 'space' ? ' ' : key === 'esc' ? 'escape' : key);
  return out.join('+');
}

// Shifted symbols like "?" already encode shift in the key itself.
const isSymbol = (k: string) => k.length === 1 && !/[a-z0-9]/i.test(k) && k !== ' ';

export interface KeyLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

const MODIFIER_KEYS = new Set(['control', 'meta', 'alt', 'shift', 'altgraph']);

/** Combo for a keyboard event, or null for a bare modifier press. */
export function eventToCombo(e: KeyLike): string | null {
  const key = e.key.toLowerCase();
  if (MODIFIER_KEYS.has(key)) return null;
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('mod');
  if (e.altKey) parts.push('alt');
  if (e.shiftKey) parts.push('shift');
  parts.push(key);
  return normalizeCombo(parts.join('+'));
}

const GLYPH: Record<string, string> = {
  escape: 'Esc',
  ' ': 'Space',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  enter: 'Enter',
  delete: 'Del',
  backspace: '⌫',
};

/** Human parts for display, e.g. ["Ctrl","Shift","Z"]. */
export function comboParts(combo: string, mac = false): string[] {
  return normalizeCombo(combo)
    .split('+')
    .map((p) => {
      if (p === 'mod') return mac ? '⌘' : 'Ctrl';
      if (p === 'alt') return mac ? '⌥' : 'Alt';
      if (p === 'shift') return mac ? '⇧' : 'Shift';
      return GLYPH[p] ?? (p.length === 1 ? p.toUpperCase() : p[0]?.toUpperCase() + p.slice(1));
    });
}

export const isMac = () =>
  typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform);

export interface Conflict {
  combo: string;
  ids: string[];
}

/** Combos bound to more than one command inside overlapping scopes ("global" overlaps everything). */
export function findConflicts(
  bindings: Record<string, string>,
  scopeOf: (id: string) => string,
): Conflict[] {
  const byCombo = new Map<string, string[]>();
  for (const [id, combo] of Object.entries(bindings)) {
    if (!combo) continue;
    const c = normalizeCombo(combo);
    byCombo.set(c, [...(byCombo.get(c) ?? []), id]);
  }
  const out: Conflict[] = [];
  for (const [combo, ids] of byCombo) {
    const clash = ids.filter((a) =>
      ids.some(
        (b) =>
          a !== b &&
          (scopeOf(a) === scopeOf(b) || scopeOf(a) === 'global' || scopeOf(b) === 'global'),
      ),
    );
    if (clash.length > 1) out.push({ combo, ids: clash });
  }
  return out;
}

export interface KeyStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export interface ShortcutMap {
  /** Effective binding per command id (default overridden by the user). */
  bindings(): Record<string, string>;
  get(id: string): string | undefined;
  /** Command that owns a combo, ignoring `except`. */
  owner(combo: string, except?: string): string | undefined;
  /** Rebinds. Empty string unbinds. Returns the conflicting command id when it clashes (not applied unless swap). */
  set(id: string, combo: string, opts?: { swap?: boolean }): { ok: boolean; conflict?: string };
  reset(id?: string): void;
  /** Copy of the user's overrides, to undo a reset with restore(). */
  snapshot(): Record<string, string>;
  restore(overrides: Record<string, string>): void;
  isCustom(id: string): boolean;
  subscribe(fn: () => void): () => void;
  version(): number;
}

const STORE_KEY = 'apds.shortcuts.v1';

registerKey({
  key: STORE_KEY,
  version: 1,
  label: 'Keyboard shortcuts',
  fallback: {} as Record<string, string>,
  format: 'json',
});

/** Shortcut map over the registry defaults, with user overrides persisted on this device. */
export function createShortcutMap(
  registry: CommandRegistry,
  storage: KeyStorage | null = localAdapter(),
  storeKey = STORE_KEY,
): ShortcutMap {
  let overrides: Record<string, string> = {};
  try {
    overrides = JSON.parse(storage?.getItem(storeKey) ?? '{}') as Record<string, string>;
  } catch {
    overrides = {};
  }
  const subs = new Set<() => void>();
  let ver = 0;
  const commit = () => {
    ver++;
    storage?.setItem(storeKey, JSON.stringify(overrides));
    for (const f of subs) f();
  };
  const bindings = () => {
    const out: Record<string, string> = {};
    for (const c of registry.list()) {
      const b = c.id in overrides ? overrides[c.id] : c.shortcut;
      if (b) out[c.id] = normalizeCombo(b);
    }
    return out;
  };
  const owner = (combo: string, except?: string) => {
    const n = normalizeCombo(combo);
    return Object.entries(bindings()).find(([id, b]) => id !== except && b === n)?.[0];
  };
  return {
    bindings,
    get: (id) => bindings()[id],
    owner,
    set(id, combo, opts) {
      const n = combo ? normalizeCombo(combo) : '';
      const other = n ? owner(n, id) : undefined;
      if (other && !opts?.swap) return { ok: false, conflict: other };
      if (other) overrides[other] = '';
      overrides[id] = n;
      commit();
      return { ok: true, conflict: other };
    },
    reset(id) {
      if (id) delete overrides[id];
      else overrides = {};
      commit();
    },
    snapshot: () => ({ ...overrides }),
    restore(saved) {
      overrides = { ...saved };
      commit();
    },
    isCustom: (id) => id in overrides,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    version: () => ver,
  };
}

export const isEditable = (el: EventTarget | null) => {
  const n = el as HTMLElement | null;
  if (!n || !('tagName' in n)) return false;
  return n.isContentEditable || /^(input|textarea|select)$/i.test(n.tagName);
};

/**
 * Capture-phase key handler. Plain-key shortcuts are ignored while typing in a field;
 * combos with Ctrl/Cmd/Alt still fire. Returns an uninstall function.
 */
export function installShortcuts(
  registry: CommandRegistry,
  map: ShortcutMap,
  getContext: () => Record<string, unknown> = () => ({}),
  target: Pick<Document, 'addEventListener' | 'removeEventListener'> = document,
): () => void {
  const onKey = (ev: Event) => {
    const e = ev as KeyboardEvent;
    if (e.defaultPrevented || e.isComposing || (e as { __apdsRecording?: boolean }).__apdsRecording)
      return;
    const combo = eventToCombo(e);
    if (!combo) return;
    const typing = isEditable(e.target);
    if (typing && !combo.startsWith('mod+') && !combo.startsWith('alt+') && combo !== 'escape')
      return;
    const hit = Object.entries(map.bindings()).find(([, b]) => b === combo);
    if (!hit) return;
    if (registry.run(hit[0], getContext())) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  target.addEventListener('keydown', onKey, true);
  return () => target.removeEventListener('keydown', onKey, true);
}
