/**
 * entity-sync-link.ts: keeps an entity world saved in browser storage and linked to a sync transport.
 *
 * Context: entity-store.ts saves a world, entity-sync.ts turns edits into Changes. Apps need both at
 * once: save after every change, send the local changes out, and apply the changes that arrive.
 * What it implements: connectWorldSync, which persists the world under a key, reports local edits to
 * the transport and applies remote changes (validated by applyChanges, so a bad change is dropped).
 * Gotcha: a bad remote change is ignored and reported through onError, the world is never half-written.
 */
import type { StorageAdapter } from '@blue-design/core/storage';
import type { ComponentMap, World } from './entity';
import { type KeyValueStore, persistWorld } from './entity-store';
import { applyChanges, type Change, recordChanges } from './entity-sync';

/** The two sides of a sync link: send local changes out, receive remote ones in. */
export interface SyncTransport {
  send(changes: Change[]): void;
  /** Subscribes to remote changes. Returns the unsubscribe function. */
  onRemote(handler: (changes: Change[]) => void): () => void;
}

/** Wraps a browser storage area as the KeyValueStore that entity-store expects. */
export function storageKeyValue(area: StorageAdapter): KeyValueStore {
  return {
    getItem: (key) => area.getItem(key),
    setItem: (key, value) => {
      area.setItem(key, value);
    },
  };
}

/**
 * Persist the world under `key` and sync it through `transport`. Returns the function that stops both.
 * Local edits are saved and sent; remote changes are applied to the world and saved again.
 */
export function connectWorldSync<C extends ComponentMap>(
  world: World<C>,
  store: KeyValueStore,
  key: string,
  transport: SyncTransport,
  onError: (error: unknown) => void = () => {},
): () => void {
  const stopPersist = persistWorld(world, store, key);
  const stopRecord = recordChanges(world, (changes) => transport.send(changes));
  const stopRemote = transport.onRemote((changes) => {
    try {
      applyChanges(world, changes);
    } catch (error) {
      onError(error);
    }
  });
  return () => {
    stopRemote();
    stopRecord();
    stopPersist();
  };
}
