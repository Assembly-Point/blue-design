import { createItemSync, watchOnline } from '@blue-design/core';
import { announce } from '@blue-design/feedback';
import { currentLocale, translate } from '@blue-design/i18n/core';
import { useStore } from 'zustand';
import { messages } from './catalog.demos';

/** One offline-first list for the whole demo. Persisted on this device under apds:demo-items. */
export const itemsStore = createItemSync({
  name: 'demo-items',
  onRejected: (message) =>
    announce({
      level: 'error',
      title: translate(messages, currentLocale(), 'Demo.Store.Rollback.Title'),
      body: message,
    }),
});

// Follow the browser's real online/offline events too.
watchOnline(itemsStore);

export const useItems = <S>(selector: (s: ReturnType<typeof itemsStore.getState>) => S) =>
  useStore(itemsStore, selector);
