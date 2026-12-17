/**
 * idb.ts: IndexedDB for anything large (documents, history), declared in the same registry
 *
 * registerDatabase() tells export-all and delete-all that a database exists, so no database is forgotten.
 * Export reads every object store of the database generically; pass `read` to shape it yourself.
 * idbKeyValue() is a small async key-value store on one database, for large values localStorage should not hold.
 */

export interface DatabaseDef {
  name: string;
  label: string;
  exportable?: boolean;
  /** Custom export. Default: every object store, as { store: rows[] }. */
  read?: () => Promise<unknown> | unknown;
}

const databases = new Map<string, DatabaseDef>();

export function registerDatabase(def: DatabaseDef): DatabaseDef {
  databases.set(def.name, def);
  return def;
}

export function listDatabases(): DatabaseDef[] {
  return [...databases.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function clearDatabases(): void {
  databases.clear();
}

export type IdbFactory = Pick<IDBFactory, 'open' | 'deleteDatabase'>;

function factory(): IdbFactory | undefined {
  try {
    return typeof indexedDB === 'undefined' ? undefined : indexedDB;
  } catch {
    return undefined; // blocked in private mode on some browsers
  }
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'));
  });
}

/** Every row of every object store, without needing to know the schema. */
export async function dumpDatabase(
  name: string,
  idb: IdbFactory | undefined = factory(),
): Promise<unknown> {
  if (!idb) return {};
  const opening = idb.open(name);
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    opening.onsuccess = () => resolve(opening.result);
    opening.onerror = () => reject(opening.error ?? new Error(`Could not open ${name}`));
    opening.onblocked = () => reject(new Error(`${name} is busy`));
  });
  try {
    const out: Record<string, unknown> = {};
    for (const store of Array.from(db.objectStoreNames)) {
      out[store] = await request(db.transaction(store, 'readonly').objectStore(store).getAll());
    }
    return out;
  } finally {
    db.close();
  }
}

/** Resolves only when IndexedDB reports the database is gone. */
export function deleteDatabase(
  name: string,
  idb: IdbFactory | undefined = factory(),
): Promise<void> {
  if (!idb) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const req = idb.deleteDatabase(name);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error(`Could not delete ${name}`));
    // Another tab still holds a connection: the delete completes when it closes.
    req.onblocked = () => undefined;
  });
}

export interface IdbKeyValue {
  get<T = unknown>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown): Promise<boolean>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
}

/** Async key-value store on one IndexedDB database. Writes resolve false on quota or private-mode errors. */
export function idbKeyValue(
  name: string,
  store = 'kv',
  idb: IdbFactory | undefined = factory(),
): IdbKeyValue {
  let opened: Promise<IDBDatabase> | undefined;
  const open = () => {
    opened ??= new Promise<IDBDatabase>((resolve, reject) => {
      if (!idb) return reject(new Error('IndexedDB unavailable'));
      const req = idb.open(name, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(store)) req.result.createObjectStore(store);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error(`Could not open ${name}`));
    });
    return opened;
  };
  const os = async (mode: IDBTransactionMode) =>
    (await open()).transaction(store, mode).objectStore(store);
  return {
    async get<T>(key: string) {
      try {
        return (await request((await os('readonly')).get(key))) as T | undefined;
      } catch {
        return undefined;
      }
    },
    async set(key, value) {
      try {
        await request((await os('readwrite')).put(value, key));
        return true;
      } catch {
        return false;
      }
    },
    async remove(key) {
      try {
        await request((await os('readwrite')).delete(key));
      } catch {
        // ignore
      }
    },
    async keys() {
      try {
        return (await request((await os('readonly')).getAllKeys())).map(String);
      } catch {
        return [];
      }
    },
  };
}
