/**
 * data-ops.ts: export-all and delete-all driven by the registry
 *
 * exportRegistered() collects every exportable registered key (and family entry) plus every registered
 * database. wipeRegistered() deletes every registered key and database, awaiting each IndexedDB delete,
 * and returns the names that failed. Because both walk the registry, a key registered tomorrow is covered today.
 */

import { localAdapter, type StorageAdapter, sessionAdapter } from './adapters';
import { deleteDatabase, dumpDatabase, type IdbFactory, listDatabases } from './idb';
import { adapterOf, listKeys, storedKeysOf } from './registry';

export interface RegistryExport {
  keys: Record<string, { label: string; value: unknown }>;
  databases: Record<string, { label: string; value: unknown }>;
}

export interface RegistryDeps {
  adapter?: StorageAdapter;
  sessionAdapter?: StorageAdapter;
  idb?: IdbFactory;
}

function parseStored(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

export async function exportRegistered(deps: RegistryDeps = {}): Promise<RegistryExport> {
  const out: RegistryExport = { keys: {}, databases: {} };
  for (const reg of listKeys()) {
    if (!reg.exportable) continue;
    const ad = adapterOf(reg, reg.area === 'session' ? deps.sessionAdapter : deps.adapter);
    for (const k of storedKeysOf(reg, ad))
      out.keys[k] = { label: reg.label, value: parseStored(ad.getItem(k)) };
  }
  for (const db of listDatabases()) {
    if (db.exportable === false) continue;
    try {
      out.databases[db.name] = {
        label: db.label,
        value: await (db.read ? db.read() : dumpDatabase(db.name, deps.idb)),
      };
    } catch (e) {
      out.databases[db.name] = {
        label: db.label,
        value: { error: e instanceof Error ? e.message : String(e) },
      };
    }
  }
  return out;
}

/** Deletes every registered key and database. Returns the names that could not be deleted. */
export async function wipeRegistered(deps: RegistryDeps = {}): Promise<string[]> {
  const failures: string[] = [];
  for (const db of listDatabases()) {
    try {
      await deleteDatabase(db.name, deps.idb);
    } catch {
      failures.push(db.name);
    }
  }
  for (const reg of listKeys()) {
    try {
      const ad = adapterOf(reg, reg.area === 'session' ? deps.sessionAdapter : deps.adapter);
      for (const k of storedKeysOf(reg, ad)) ad.removeItem(k);
    } catch {
      failures.push(reg.key);
    }
  }
  return failures;
}

/** The adapters the registry uses by default (for callers that list raw keys). */
export function defaultAdapters(): { local: StorageAdapter; session: StorageAdapter } {
  return { local: localAdapter(), session: sessionAdapter() };
}
