/**
 * data-ops.ts: the logic behind "export all my data" and "delete all my data".
 *
 * Context: users own their data in a Blue Design app, and the Data section of Settings lets them take it
 * out or wipe it. The dialogs in DataDialogs.tsx call the functions here, so the rules can be
 * tested without the screen.
 * What it implements: DataSource (a named reader for one part of the app's data), buildExport (reads
 * every source into one JSON object, and records a failing source as an error message instead of
 * stopping), deleteIndexedDb (resolves once the browser reports the database is gone), and wipeAll
 * (clears the targets described by WipeTargets).
 * Gotcha: a failing source is written into the export rather than aborting it, so one broken
 * part never costs the user the rest of their data.
 */
import {
  deleteDatabase,
  exportRegistered,
  listDatabases,
  listKeys,
  localAdapter,
  type RegistryExport,
  sessionAdapter,
} from '@blue-design/core/storage';

export interface DataSource {
  /** Shown in the export file and the delete confirmation. */
  name: string;
  read: () => Promise<unknown> | unknown;
}

export interface ExportFile {
  app: string;
  exportedAt: string;
  data: Record<string, unknown>;
  /** Every key and database registered in @blue-design/core storage, so nothing stored is left out. */
  registered?: RegistryExport;
}

/** Collects every source into one JSON-able object. A failing source is recorded, not fatal. */
export async function buildExport(
  app: string,
  sources: readonly DataSource[],
  now = new Date(),
  registry: () => Promise<RegistryExport> = exportRegistered,
): Promise<ExportFile> {
  const data: Record<string, unknown> = {};
  for (const s of sources) {
    try {
      data[s.name] = await s.read();
    } catch (e) {
      data[s.name] = { error: e instanceof Error ? e.message : String(e) };
    }
  }
  let registered: RegistryExport | undefined;
  try {
    registered = await registry();
  } catch {
    // the explicit sources are still exported
  }
  return { app, exportedAt: now.toISOString(), data, registered };
}

/** Promise wrapper that resolves only when IndexedDB reports the database is gone. */
export function deleteIndexedDb(
  name: string,
  idb?: Pick<IDBFactory, 'deleteDatabase'>,
): Promise<void> {
  return deleteDatabase(name, idb as IDBFactory | undefined);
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
    /** Called with the name of each database or key actually removed, to build the receipt. */
    onDeleted?: (name: string) => void;
  } = {},
): Promise<string[]> {
  const failures: string[] = [];
  const deleteDb = deps.deleteDb ?? ((n) => deleteIndexedDb(n));
  // Everything registered in the storage layer goes too, so a new key or database is never forgotten.
  const registeredDbs = listDatabases().map((d) => d.name);
  for (const name of [...new Set([...t.databases, ...registeredDbs])]) {
    try {
      await deleteDb(name);
      deps.onDeleted?.(`IndexedDB: ${name}`);
    } catch {
      failures.push(name);
    }
  }
  try {
    const reg = listKeys();
    const sweep = (
      st: Pick<Storage, 'length' | 'key' | 'removeItem'>,
      area: 'local' | 'session',
      prefixes: readonly string[],
    ) => {
      const owned = (k: string) =>
        reg.some((r) => r.area === area && (r.prefix ? k.startsWith(r.key) : k === r.key));
      const keys: string[] = [];
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        if (k && (prefixes.some((p) => k.startsWith(p)) || owned(k))) keys.push(k);
      }
      for (const k of keys) {
        st.removeItem(k);
        deps.onDeleted?.(`${area === 'local' ? 'Local' : 'Session'}: ${k}`);
      }
    };
    sweep(deps.storage ?? localAdapter(), 'local', t.localKeyPrefixes);
    sweep(sessionAdapter(), 'session', []);
  } catch {
    failures.push('storage');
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

/** A file the export archive carries as is (an original upload, a picture, a PDF...). */
export interface ExportBlob {
  name: string;
  data: Uint8Array | string;
}
export type ExportFilesHook = () => Promise<readonly ExportBlob[]> | readonly ExportBlob[];

const exportFileHooks = new Set<ExportFilesHook>();

/** Registers a hook that returns original files for the export. Returns the unregister function. */
export function registerExportFiles(hook: ExportFilesHook): () => void {
  exportFileHooks.add(hook);
  return () => exportFileHooks.delete(hook);
}

/** Runs every hook; a failing hook is skipped so one broken store never blocks the export. */
export async function collectExportFiles(): Promise<ExportBlob[]> {
  const out: ExportBlob[] = [];
  for (const hook of exportFileHooks) {
    try {
      out.push(...(await hook()));
    } catch {
      // skipped: the JSON export still goes out
    }
  }
  return out;
}
