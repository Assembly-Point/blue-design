/**
 * store.ts: the one shared, offline-first list of the demo, the data behind the Sync page.
 *
 * Where it lives: apps/demo/src. Used by SyncDemo.tsx and the Layout (for the offline badge).
 * Problem: an app that works offline needs its data on the device first and syncs later. Building
 * that from scratch in each app is risky, so the demo shows the shared pattern once.
 * What it does: creates an item store with createItemSync (saved in localStorage under the name
 * demo-items), reports changes the server rejects through announce, and follows the browser's real
 * online and offline events with watchOnline. useItems is a small hook that reads one slice.
 * Gotcha: the data lives only in this browser until the sync runs. Clearing site data loses
 * anything not yet sent.
 */
import { createItemSync, watchOnline } from '@apds/core';
import { announce } from '@apds/feedback';
import { useStore } from 'zustand';

/** One offline-first list for the whole demo. Persisted in localStorage under apds:demo-items. */
export const itemsStore = createItemSync({
  name: 'demo-items',
  onRejected: (message) => announce({ level: 'error', title: 'Change rolled back', body: message }),
});

// Follow the browser's real online/offline events too.
watchOnline(itemsStore);

export const useItems = <S>(selector: (s: ReturnType<typeof itemsStore.getState>) => S) =>
  useStore(itemsStore, selector);
