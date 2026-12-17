/**
 * store.ts: keeps the Vetos decisions on the device first, then syncs them to the server.
 *
 * Where it lives: apps/vetos/src. Read by the views and the toolbar, and written by the verdict buttons.
 * Problem: a veto is a decision that must never be lost. Reviewers may work offline, switch
 * devices, or close the tab mid-review, and the page must still show and keep what they chose.
 * What it does: holds the decisions in a Zustand store persisted to localStorage. Each change is
 * saved at once, marked dirty, and sent with flush() after a short pause. pull() brings in the
 * server copy and merges it with mergeDecisions. The sync state (idle, pending, saving, saved,
 * offline) drives the SyncBadge.
 * Gotcha: a local change always wins over a stale server copy until it is confirmed. The dirty
 * list is what makes that safe, so do not clear it outside flush().
 */
import { comment, type DecisionMap, decide, mergeDecisions } from '@apds/variants/decisions';
import type { Decision, Verdict } from '@apds/variants/schemas';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { fetchVetos, isAuthError, postVetos } from './api';

export type SyncState = 'idle' | 'pending' | 'saving' | 'saved' | 'offline' | 'signin';

interface VetoStore {
  decisions: DecisionMap;
  /** Ids written locally and not yet confirmed by the Worker. */
  dirty: string[];
  sync: SyncState;
  decide: (id: string, kind: Decision['kind'], verdict: Verdict) => void;
  setComment: (id: string, kind: Decision['kind'], text: string) => void;
  flush: () => Promise<void>;
  pull: () => Promise<void>;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useVetos = create<VetoStore>()(
  persist(
    (set, get) => {
      const touch = (decisions: DecisionMap, id: string) => {
        set({ decisions, dirty: [...new Set([...get().dirty, id])], sync: 'pending' });
        clearTimeout(timer);
        // Debounced so typing a comment sends once, not per keystroke.
        timer = setTimeout(() => void get().flush(), 500);
      };
      return {
        decisions: {},
        dirty: [],
        sync: 'idle',
        decide: (id, kind, verdict) =>
          touch(decide(get().decisions, id, kind, verdict, Date.now()), id),
        setComment: (id, kind, text) =>
          touch(comment(get().decisions, id, kind, text, Date.now()), id),
        flush: async () => {
          const { dirty, decisions } = get();
          if (dirty.length === 0) return;
          const sent = dirty.map((id) => decisions[id]).filter((d): d is Decision => !!d);
          set({ sync: 'saving' });
          try {
            await postVetos(sent);
            // Keep ids edited while the request was in flight.
            const still = get().dirty.filter(
              (id) => get().decisions[id]?.updatedAt !== sent.find((d) => d.id === id)?.updatedAt,
            );
            set({ dirty: still, sync: still.length ? 'pending' : 'saved' });
          } catch (e) {
            // 401/403: decisions stay on this device until the owner signs in.
            set({ sync: isAuthError(e) ? 'signin' : 'offline' });
          }
        },
        pull: async () => {
          try {
            const remote = await fetchVetos();
            set({ decisions: mergeDecisions(get().decisions, remote) });
            await get().flush();
          } catch {
            set({ sync: get().dirty.length ? 'offline' : 'idle' });
          }
        },
      };
    },
    {
      name: 'apds:vetos',
      partialize: (s) => ({ decisions: s.decisions, dirty: s.dirty }),
    },
  ),
);
