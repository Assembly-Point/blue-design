/**
 * store.ts: the share builder's own data, kept in this browser: the task tree and the public links made from it.
 *
 * Where it lives: apps/site/src/share. Registered with the storage layer, so "export my data" and "delete my
 * data" in settings cover it. A link's edit key lives only here: losing the browser data means the link can no
 * longer be changed (it still opens).
 */

import type { ShareTask } from '@blue-design/core/share';
import { registerKey } from '@blue-design/core/storage';
import { useSyncExternalStore } from 'react';

export interface SavedView {
  id: string;
  /** Edit key answered once by POST /shares. */
  key: string;
  title: string;
  note?: string;
  chosen: string[];
}

export interface ShareState {
  tasks: ShareTask[];
  views: SavedView[];
}

const EMPTY: ShareState = { tasks: [], views: [] };

const key = registerKey<ShareState>({
  key: 'apds:share:v1',
  version: 1,
  label: 'Shared views (tasks and public links)',
  fallback: EMPTY,
  format: 'json',
});

function read(raw: unknown): ShareState {
  const o = (raw ?? {}) as Partial<ShareState>;
  return {
    tasks: Array.isArray(o.tasks) ? o.tasks : [],
    views: Array.isArray(o.views)
      ? o.views.filter((v) => v && typeof v.id === 'string' && typeof v.key === 'string')
      : [],
  };
}

let snapshot = read(key.get());
const listeners = new Set<() => void>();
key.subscribe(() => {
  snapshot = read(key.get());
  for (const fn of listeners) fn();
});

export const getShare = (): ShareState => snapshot;
export function setShare(fn: (s: ShareState) => ShareState): void {
  snapshot = fn(snapshot);
  key.set(snapshot);
  for (const l of listeners) l();
}

export function useShare(): ShareState {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getShare,
    getShare,
  );
}

/** A first project so the page is not empty on a first visit; every row can be edited or deleted. */
export function sampleTasks(lang: 'fr' | 'en'): ShareTask[] {
  const fr = lang === 'fr';
  return [
    {
      id: 'move',
      title: fr ? 'Préparer le déménagement' : 'Get ready to move',
      children: [
        {
          id: 'boxes',
          title: fr ? 'Faire les boîtes' : 'Pack the boxes',
          children: [
            { id: 'books', title: fr ? 'Livres' : 'Books', estimate: 90, done: true },
            { id: 'kitchen', title: fr ? 'Cuisine' : 'Kitchen', estimate: 120, progress: 0.4 },
            { id: 'closet', title: fr ? 'Garde-robe' : 'Closet', estimate: 60 },
          ],
        },
        {
          id: 'truck',
          title: fr ? 'Réserver le camion' : 'Book the truck',
          estimate: 20,
          done: true,
        },
        { id: 'address', title: fr ? 'Changer d’adresse' : 'Change address', estimate: 45 },
      ],
    },
    {
      id: 'car',
      title: fr ? 'Préparer l’auto' : 'Get the car ready',
      children: [
        { id: 'tires', title: fr ? 'Pneus d’hiver' : 'Winter tires', estimate: 60, done: true },
        { id: 'oil', title: fr ? 'Changement d’huile' : 'Oil change', estimate: 45 },
      ],
    },
  ];
}
