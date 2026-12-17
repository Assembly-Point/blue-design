import { idbKeyValue } from '@apds/core/storage';
import { useLocale } from '@apds/i18n';
import { BackupPanel, createCloudTarget, createIdbTarget, createSaveManager } from '@apds/systems';
import { useCallback, useEffect, useMemo } from 'react';
import { itemsStore } from './store';

const DOC_ID = 'demo-items';
const AUTOSAVE_MS = 800;

/** This device's copy lives in IndexedDB, so large lists do not hit the localStorage quota. */
const idbTarget = createIdbTarget(idbKeyValue('apds-demo-saves', 'docs'));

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

  const backup = useCallback(
    () => void manager.save({ id: DOC_ID, name: DOC_ID, data: snapshot(), updatedAt: Date.now() }),
    [manager],
  );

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
