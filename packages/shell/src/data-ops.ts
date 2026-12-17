/**
 * data-ops.ts: the logic behind "export all my data" and "delete all my data".
 *
 * Context: users own their data in an APDS app, and the Data section of Settings lets them take it
 * out or wipe it. The dialogs in DataDialogs.tsx call the functions here, so the rules can be
 * tested without the screen.
 * What it implements: DataSource (a named reader for one part of the app's data), buildExport (reads
 * every source into one JSON object, and records a failing source as an error message instead of
 * stopping), deleteIndexedDb (resolves once the browser reports the database is gone), and wipeAll
 * (clears each target the app lists: local storage keys, IndexedDB databases and so on).
 * Gotcha: a failing source is written into the export rather than aborting it, so one broken
 * part never costs the user the rest of their data.
 */
export interface DataSource {
  /** Shown in the export file and the delete confirmation. */
  name: string;
  read: () => Promise<unknown> | unknown;
}

export interface ExportFile {
  app: string;
  exportedAt: string;
  data: Record<string, unknown>;
}

/** Collects every source into one JSON-able object. A failing source is recorded, not fatal. */
export async function buildExport(
  app: string,
  sources: readonly DataSource[],
  now = new Date(),
): Promise<ExportFile> {
  const data: Record<string, unknown> = {};
  for (const s of sources) {
    try {
      data[s.name] = await s.read();
    } catch (e) {
      data[s.name] = { error: e instanceof Error ? e.message : String(e) };
    }
  }
  return { app, exportedAt: now.toISOString(), data };
}

/** Promise wrapper that resolves only when IndexedDB reports the database is gone. */
export function deleteIndexedDb(
  name: string,
  idb: Pick<IDBFactory, 'deleteDatabase'> | undefined = typeof indexedDB === 'undefined'
    ? undefined
    : indexedDB,
): Promise<void> {
  if (!idb) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const req = idb.deleteDatabase(name);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error(`Could not delete ${name}`));
    // Another tab still holds a connection: wait, the delete completes when it closes.
    req.onblocked = () => undefined;
  });
}

export interface WipeTargets {
  databases: readonly string[];
  localKeyPrefixes: readonly string[];
  extra?: readonly (() => Promise<void> | void)[];
}

/** Deletes everything, awaiting each step, and only then calls `reload`. Returns failures. */
export async function wipeAll(
  t: WipeTargets,
  reload: () => void,
  deps: {
    deleteDb?: (name: string) => Promise<void>;
    storage?: Pick<Storage, 'length' | 'key' | 'removeItem'>;
  } = {},
): Promise<string[]> {
  const failures: string[] = [];
  const deleteDb = deps.deleteDb ?? ((n) => deleteIndexedDb(n));
  for (const name of t.databases) {
    try {
      await deleteDb(name);
    } catch {
      failures.push(name);
    }
  }
  try {
    const st = deps.storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
    if (st) {
      const keys: string[] = [];
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        if (k && t.localKeyPrefixes.some((p) => k.startsWith(p))) keys.push(k);
      }
      for (const k of keys) st.removeItem(k);
    }
  } catch {
    failures.push('localStorage');
  }
  for (const fn of t.extra ?? []) {
    try {
      await fn();
    } catch {
      failures.push('extra');
    }
  }
  reload();
  return failures;
}
