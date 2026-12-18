/**
 * SectionUndo.tsx: makes a Settings section "live with Undo": a change applies at once and can be reversed.
 *
 * Context: a Settings change is saved as soon as it is made, so a slip must be one click to reverse.
 * A section does not list the keys it writes, so the wrapper takes a snapshot of the local store.
 * What it implements: SectionUndo records the stored values on pointer down, key down or change
 * (capture phase, before the handler writes), and after the change compares them. A changed store
 * raises an undoable toast; Undo writes the old values back and reloads the page.
 * Gotcha: the reload is needed because some stores read their values only at start-up. Data and
 * security sections are not wrapped: undoing a wipe would bring deleted data back.
 */
import { localAdapter, type StorageAdapter } from '@apds/core/storage';
import { toasts } from '@apds/feedback';
import { type ReactNode, useRef } from 'react';
import { useT } from './catalog';

export type StoreSnapshot = Map<string, string>;

export function snapshotStore(store: StorageAdapter): StoreSnapshot {
  const m: StoreSnapshot = new Map();
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    const v = k === null ? null : store.getItem(k);
    if (k !== null && v !== null) m.set(k, v);
  }
  return m;
}

/** Keys added, changed or removed between two snapshots. */
export function changedKeys(a: StoreSnapshot, b: StoreSnapshot): string[] {
  const keys = new Set([...a.keys(), ...b.keys()]);
  return [...keys].filter((k) => a.get(k) !== b.get(k));
}

/** Writes the old values back for every key that changed since `before`. */
export function restoreSnapshot(
  store: StorageAdapter,
  before: StoreSnapshot,
  after: StoreSnapshot,
): void {
  for (const k of changedKeys(before, after)) {
    const old = before.get(k);
    if (old === undefined) store.removeItem(k);
    else store.setItem(k, old);
  }
}

export function SectionUndo({ children }: { children: ReactNode }) {
  const t = useT();
  const store = localAdapter();
  const before = useRef<StoreSnapshot | null>(null);

  const begin = () => {
    before.current = snapshotStore(store);
  };
  const end = () => {
    const start = before.current;
    before.current = null;
    if (!start) return;
    // Wait one tick so the handler has written its value first.
    setTimeout(() => {
      const now = snapshotStore(store);
      if (changedKeys(start, now).length === 0) return;
      toasts.undoable({
        title: t('Menu.Settings.Changed.Title'),
        label: t('Shell.Undo.Action'),
        onUndo: () => {
          restoreSnapshot(store, start, now);
          location.reload();
        },
      });
    }, 0);
  };

  return (
    <div
      role="group"
      style={{ display: 'contents' }}
      onPointerDownCapture={begin}
      onKeyDownCapture={begin}
      onChangeCapture={begin}
      onClick={end}
      onKeyUp={end}
      onChange={end}
    >
      {children}
    </div>
  );
}
