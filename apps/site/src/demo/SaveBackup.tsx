import { idbKeyValue } from '@apds/core/storage';
import { useLocale } from '@apds/i18n';
import { registerUnsavedGuard } from '@apds/shell';
import {
  BackupPanel,
  createCloudTarget,
  createDriveAuth,
  createDriveTarget,
  createGoogleDriveApi,
  createIdbTarget,
  createSaveManager,
  DriveConnect,
  type GisGoogle,
  type RemoteRevision,
  readDriveClientId,
} from '@apds/systems';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Autosave, createAutosave } from './autosave';
import { exportSnapshotBlob, parseSnapshot, snapshotOf } from './saveSnapshot';
import { itemsStore } from './store';

const DOC_ID = 'demo-items';
const AUTOSAVE_MS = 800;
const GIS_SRC = 'https://accounts.google.com/gsi/client';

/** This device's copy lives in IndexedDB, so large lists do not hit the localStorage quota. */
const idbTarget = createIdbTarget(idbKeyValue('apds-demo-saves', 'docs'));

/** Loads Google Identity Services once; only called when the build has a Drive client id. */
function loadGis(): Promise<GisGoogle> {
  const w = window as unknown as { google?: GisGoogle };
  if (w.google) return Promise.resolve(w.google);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = GIS_SRC;
    s.async = true;
    s.onload = () => (w.google ? resolve(w.google) : reject(new Error('GIS unavailable')));
    s.onerror = () => reject(new Error('GIS unavailable'));
    document.head.append(s);
  });
}

/** Google Drive is a save place only when the build has VITE_GOOGLE_CLIENT_ID. */
const driveAuth = createDriveAuth({
  clientId: readDriveClientId(import.meta.env),
  loadGoogle: loadGis,
});

/** The real Drive calls, shared by the save target and the "Open from Drive" list. */
const driveApi = createGoogleDriveApi({ token: () => driveAuth.requireToken() });

type Item = ReturnType<typeof itemsStore.getState>['items'][string];

/**
 * Loads a Drive file into the list. parseSnapshot throws on a bad file, so nothing is loaded; the
 * returned function puts the previous list back for the Undo button.
 */
function openFromDrive(data: string): () => void {
  const previous = itemsStore.getState().items;
  const items = parseSnapshot<Item>(data);
  itemsStore.setState({ items });
  return () => itemsStore.setState({ items: previous });
}

/** The document every backup target stores: a snapshot of the list. */
function snapshot(): string {
  return snapshotOf(itemsStore.getState().items);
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
  const lang = locale === 'fr' ? 'fr' : 'en';
  const manager = useMemo(
    () =>
      createSaveManager({
        targets: [
          idbTarget,
          createCloudTarget({ baseUrl: '/design/api' }),
          ...(driveAuth.configured
            ? [
                createDriveTarget({
                  api: driveApi,
                  hasAccess: () => driveAuth.token() !== null,
                }),
              ]
            : []),
        ],
      }),
    [],
  );

  /** Server versions of this document; empty when the person is not signed in to the cloud. */
  const [remote, setRemote] = useState<RemoteRevision[]>([]);
  const refreshRemote = useCallback(async () => {
    try {
      const res = await fetch(`/design/api/docs/${DOC_ID}/versions`, { credentials: 'include' });
      if (!res.ok) return setRemote([]);
      const body = (await res.json()) as { versions: { updatedAt: number; size: number }[] };
      setRemote(
        body.versions.map((v) => ({ id: String(v.updatedAt), savedAt: v.updatedAt, size: v.size })),
      );
    } catch {
      setRemote([]);
    }
  }, []);

  /** True from the first edit until a save completes, so a reload asks before losing the list. */
  const unsaved = useRef(false);

  const backup = useCallback(async () => {
    const data = snapshot();
    await manager.save({ id: DOC_ID, name: DOC_ID, data, updatedAt: Date.now() });
    if (snapshot() === data) unsaved.current = false;
    await refreshRemote();
  }, [manager, refreshRemote]);

  useEffect(() => registerUnsavedGuard(() => unsaved.current), []);

  useEffect(() => {
    let autosave: Autosave | undefined;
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
      autosave = createAutosave({
        subscribe: (listener) => itemsStore.subscribe(listener),
        save: backup,
        delayMs: AUTOSAVE_MS,
        onDirty: () => {
          unsaved.current = true;
        },
      });
    })();
    return () => {
      stopped = true;
      autosave?.dispose();
    };
  }, [backup]);

  useEffect(() => {
    void refreshRemote();
  }, [refreshRemote]);

  const exportJson = () => {
    const url = URL.createObjectURL(exportSnapshotBlob(itemsStore.getState().items));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${DOC_ID}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <DriveConnect
        auth={driveAuth}
        lang={lang}
        onSignedIn={() => void backup()}
        api={driveApi}
        onSave={backup}
        onOpen={openFromDrive}
      />
      <BackupPanel
        manager={manager}
        lang={lang}
        onBackup={backup}
        onExport={exportJson}
        remote={remote}
        layout="compact"
      />
    </>
  );
}
