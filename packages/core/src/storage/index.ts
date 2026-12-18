/**
 * storage: the one place Blue Design reads and writes the browser's storage
 * Import from '@blue-design/core/storage' in small packages (no zod or sync engine pulled in), or from '@blue-design/core'.
 */
import {
  adapterKeys,
  isQuotaError,
  localAdapter,
  memoryAdapter,
  onStorageIssue,
  sessionAdapter,
  setDefaultAdapter,
} from './adapters';
import { exportRegistered, wipeRegistered } from './data-ops';
import { notifyKey, watchKey } from './events';
import { idbKeyValue, listDatabases, registerDatabase } from './idb';
import { listKeys, registerKey } from './registry';

export * from './adapters';
export * from './data-ops';
export * from './events';
export * from './idb';
export * from './registry';
export * from './versioned';

/** Everything in one object, for `storage.registerKey(...)` style use. */
export const storage = {
  registerKey,
  registerDatabase,
  listKeys,
  listDatabases,
  exportAll: exportRegistered,
  deleteAll: wipeRegistered,
  local: localAdapter,
  session: sessionAdapter,
  memory: memoryAdapter,
  setDefaultAdapter,
  onIssue: onStorageIssue,
  isQuotaError,
  keysOf: adapterKeys,
  watch: watchKey,
  notify: notifyKey,
  idbKeyValue,
};
