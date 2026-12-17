import { localAdapter } from '@apds/core/storage';
import { useLocale } from '@apds/i18n';
import {
  BackupPanel,
  createCloudTarget,
  createLocalTarget,
  createSaveManager,
} from '@apds/systems';
import { useMemo } from 'react';
import { itemsStore } from './store';

const DOC_ID = 'demo-items';

/** The document every backup target stores: a snapshot of the list. */
function snapshot(): string {
  return JSON.stringify(Object.values(itemsStore.getState().items));
}

/** Local and cloud saves of the demo list, with history and JSON export. */
export function SaveBackup() {
  const { locale } = useLocale();
  const manager = useMemo(
    () =>
      createSaveManager({
        targets: [createLocalTarget(localAdapter()), createCloudTarget({ baseUrl: '/design/api' })],
      }),
    [],
  );

  const backup = () =>
    void manager.save({ id: DOC_ID, name: DOC_ID, data: snapshot(), updatedAt: Date.now() });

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
