import { type ComponentMap, createWorld, type Entity, type EntityDef, type World } from './entity';

/** Minimal key-value store, satisfied by localStorage and any async-free wrapper. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface Snapshot {
  v: 1;
  entities: { id: string; data: Record<string, unknown> }[];
}

/**
 * Load a world from the store, validating every component against its schema.
 * A missing or corrupt snapshot falls back to the seed, so the app never fails to start.
 * JSON drops Date objects: store dates as ISO strings and use z.coerce.date() in the schema.
 */
export function restoreWorld<C extends ComponentMap>(
  def: EntityDef<C>,
  store: KeyValueStore,
  key: string,
  seed: Record<string, unknown>[] = [],
): World<C> {
  const raw = store.getItem(key);
  if (raw) {
    try {
      const snap = JSON.parse(raw) as Snapshot;
      if (snap?.v === 1 && Array.isArray(snap.entities)) {
        const world = createWorld(def, []);
        for (const e of snap.entities) world.insert(e.data, e.id);
        return world;
      }
    } catch {
      // Corrupt snapshot: fall through to the seed.
    }
  }
  return createWorld(def, seed);
}

/** Write the world to the store on every change. Returns the unsubscribe function. */
export function persistWorld<C extends ComponentMap>(
  world: World<C>,
  store: KeyValueStore,
  key: string,
): () => void {
  const save = () => {
    const snap: Snapshot = {
      v: 1,
      entities: world
        .all()
        .map((e: Entity<C>) => ({ id: e.id, data: e.data as Record<string, unknown> })),
    };
    store.setItem(key, JSON.stringify(snap));
  };
  save();
  return world.subscribe(save);
}
