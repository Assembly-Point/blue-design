import { idbKeyValue } from '@blue-design/core/storage';
import { useLocale } from '@blue-design/i18n';
import { registerUnsavedGuard } from '@blue-design/shell';
import {
  BackupPanel,
  createCloudTarget,
  createIdbTarget,
  createSaveManager,
} from '@blue-design/systems';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { itemsStore } from './store';

const DOC_ID = 'demo-items';
const AUTOSAVE_MS = 800;

/** This device's copy lives in IndexedDB, so large lists do not hit the localStorage quota. */
const idbTarget = createIdbTarget(idbKeyValue('blue-design-demo-saves', 'docs'));

/** The document every backup target stores: a snapshot of the list. */
function snapshot(): string {
  return JSON.stringify(Object.values(itemsStore.getState().items));
}

/** Puts a saved list back into the store. Only used when the store is empty (for example after a cleared localStorage). */
function restore(data: string) {
  const list: unknown = JSON.parse(data);
  if (!Array.isArray(list)) return;
  type Item = ReturnType<typeof itemsStore.getState>['items'][string];
  const items = list.filter((i): i is Item => typeof i?.id === 'string');
  itemsStore.setState({ items: Object.fromEntries(items.map((i) => [i.id, i])) });
}

/** Local (IndexedDB) and cloud saves of the demo list: reload on open, autosave on change, export to a file. */
export function SaveBackup() {
  const { locale } = useLocale();
  const manager = useMemo(
    () =>
      createSaveManager({
        targets: [idbTarget, createCloudTarget({ baseUrl: '/design/api' })],
      }),
    [],
  );

  /** True from the first edit until a save completes, so a reload asks before losing the list. */
  const unsaved = useRef(false);

  const backup = useCallback(async () => {
    const data = snapshot();
    await manager.save({ id: DOC_ID, name: DOC_ID, data, updatedAt: Date.now() });
    if (snapshot() === data) unsaved.current = false;
  }, [manager]);

  useEffect(() => registerUnsavedGuard(() => unsaved.current), []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unsubscribe: (() => void) | undefined;
    let stopped = false;
    void (async () => {
      const stored = await idbTarget.load?.(DOC_ID);
      if (stopped) return;
      if (stored && Object.keys(itemsStore.getState().items).length === 0) {
        try {
          restore(stored.data);
        } catch {
          // a damaged copy is ignored; the next change overwrites it
        }
      }
      unsubscribe = itemsStore.subscribe(() => {
        unsaved.current = true;
        clearTimeout(timer);
        timer = setTimeout(backup, AUTOSAVE_MS);
      });
    })();
    return () => {
      stopped = true;
      clearTimeout(timer);
      unsubscribe?.();
    };
  }, [backup]);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([snapshot()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${DOC_ID}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <BackupPanel
      manager={manager}
      lang={locale === 'fr' ? 'fr' : 'en'}
      onBackup={backup}
      onExport={exportJson}
      layout="compact"
    />
  );
}
