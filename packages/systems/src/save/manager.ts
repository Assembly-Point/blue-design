/**
 * manager.ts: saves one document to every place at once, keeps snapshots, and reports the state
 *
 * Context: this is the engine behind the save status. When the person edits, the app calls save(doc),
 * and the manager fans that out to every target (browser, cloud, Drive) without letting one slow or
 * failing place block the others. It also keeps a history of snapshots so an earlier version can be
 * restored.
 * What it implements: createSaveManager(options) starts a Zustand store with the browser state, the
 * per-target statuses and the snapshot history. save(doc) writes to every target, waits until all have
 * settled, and never throws, so the UI keeps working. Each target's result goes into its status (saved,
 * error, needs access), and a snapshot is added unless it equals the last one (dedupe). restore(id)
 * returns a snapshot's document. The dropped count shows how many old snapshots were trimmed.
 * Gotcha: a target that needs access is reported as needs-access, not as an error, so the person is
 * asked to grant it rather than told something broke.
 */
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { SaveTargets } from './status';
import {
  type BrowserState,
  NeedsAccessError,
  type SaveDoc,
  type SaveTarget,
  type TargetKind,
} from './types';

export interface HistoryEntry {
  id: string;
  savedAt: number;
  size: number;
  doc: SaveDoc;
}

export interface SaveState {
  browser: BrowserState;
  targets: SaveTargets;
  history: HistoryEntry[];
}

export interface SaveManagerOptions {
  targets: SaveTarget[];
  now?: () => number;
  /** Max snapshots kept. Older ones are dropped and the count is exposed via `dropped`. */
  maxHistory?: number;
  /** Skip a snapshot when the data equals the last one. */
  dedupe?: boolean;
}

export interface SaveManager {
  store: StoreApi<SaveState>;
  /** Fan out to every target; resolves when all settled. Never throws. */
  save(doc: SaveDoc): Promise<void>;
  restore(entryId: string): SaveDoc | null;
  readonly dropped: number;
}

export function createSaveManager(opts: SaveManagerOptions): SaveManager {
  const now = opts.now ?? Date.now;
  const max = opts.maxHistory ?? 30;
  let dropped = 0;
  let seq = 0;
  const initial: SaveTargets = {};
  for (const t of opts.targets) initial[t.kind] = { state: 'saved' };
  const store = createStore<SaveState>(() => ({ browser: 'saved', targets: initial, history: [] }));
  const patch = (kind: TargetKind, status: SaveTargets[TargetKind]) =>
    store.setState((s) => ({ targets: { ...s.targets, [kind]: status } }));

  return {
    store,
    get dropped() {
      return dropped;
    },
    async save(doc) {
      const last = store.getState().history[0];
      if (!(opts.dedupe !== false && last?.doc.data === doc.data && last.doc.id === doc.id)) {
        const entry: HistoryEntry = { id: `v${++seq}`, savedAt: now(), size: doc.data.length, doc };
        store.setState((s) => {
          const next = [entry, ...s.history];
          dropped += Math.max(0, next.length - max);
          return { history: next.slice(0, max) };
        });
      }
      store.setState({ browser: 'saving' });
      for (const t of opts.targets) patch(t.kind, { state: 'saving' });
      const results = await Promise.all(
        opts.targets.map(async (t) => {
          try {
            await t.save(doc);
            patch(t.kind, { state: 'saved', savedAt: now() });
            return true;
          } catch (e) {
            const needs = e instanceof NeedsAccessError;
            patch(t.kind, {
              state: needs ? 'needs-access' : 'error',
              message: (e as Error).message,
            });
            return false;
          }
        }),
      );
      // Browser state fails only when nothing at all could keep the data.
      store.setState({
        browser: results.length > 0 && results.every((r) => !r) ? 'failed' : 'saved',
      });
    },
    restore(entryId) {
      return store.getState().history.find((h) => h.id === entryId)?.doc ?? null;
    },
  };
}
