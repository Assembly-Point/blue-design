/**
 * index.ts: public entry point of the save system (saving a document safely, to several places at once)
 *
 * Context: a Blue Design app must never lose the person's work. The save system writes each change to every
 * place the app has (the browser, the cloud, Google Drive), shows one clear status sentence, and keeps
 * a history of snapshots so an earlier version can be restored. Apps import it from '@blue-design/systems'.
 * What it exposes: the storage adapters (adapters), the Google Drive helpers (drive and drive-api), the
 * save manager (manager), offline handling (offline), the screen (SaveUI), the status sentence (status)
 * and the shared types (types).
 * Gotcha: this file only re-exports, so importing it has no side effects.
 */
export * from './adapters';
export * from './doc-file';
export * from './drive';
export * from './drive-api';
export * from './file-access';
export * from './idb-target';
export * from './manager';
export * from './offline';
export * from './recovery';
export * from './SaveUI';
export * from './status';
export * from './types';
