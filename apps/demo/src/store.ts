import { createItemSync, watchOnline } from '@apds/core';
import { notify } from '@apds/ui';
import { useStore } from 'zustand';

/** One offline-first list for the whole demo. Persisted in localStorage under apds:demo-items. */
export const itemsStore = createItemSync({
  name: 'demo-items',
  onRejected: (message) => notify({ kind: 'error', title: 'Change rolled back', body: message }),
});

// Follow the browser's real online/offline events too.
watchOnline(itemsStore);

export const useItems = <S>(selector: (s: ReturnType<typeof itemsStore.getState>) => S) =>
  useStore(itemsStore, selector);
