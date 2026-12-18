/**
 * entity.ts: a tiny entity-component store, the in-memory "world" that holds app records.
 *
 * Context: apps keep lists of things (tasks, people, shapes) that tables, boards and inspectors
 * all read and write. Instead of one ad hoc state per screen, records are entities: an id plus a
 * bag of components, each described by a Zod schema. The schema is the single source of truth for
 * what a valid record looks like, and it is what fields.ts turns into form controls.
 * What it implements: defineEntity (names a set of components and parses bags), createWorld (holds
 * the entities and notifies subscribers on every change), runQuery and useQuery (select entities
 * by the components they own, filter, and sort), and flatten (a flat record for tables).
 * Why it exists here: it lets the views in @blue-design/data share one data source, and entity-store.ts
 * can save and restore the same world.
 * Gotcha: invalid data throws a Zod error on parse, so validate at the edges, not inside views.
 */
import { useSyncExternalStore } from 'react';
import type { z } from 'zod';

/** A component is a named, Zod-described bag of fields. An entity owns any subset of them. */
export type ComponentMap = Record<string, z.ZodType>;
export type Bag<C extends ComponentMap> = { [K in keyof C]?: z.output<C[K]> };
export interface Entity<C extends ComponentMap> {
  id: string;
  data: Bag<C>;
}

export interface EntityDef<C extends ComponentMap> {
  name: string;
  components: C;
  /** Validate and return a bag; throws a ZodError when a component is invalid. */
  parse(bag: Record<string, unknown>): Bag<C>;
}

export function defineEntity<C extends ComponentMap>(name: string, components: C): EntityDef<C> {
  return {
    name,
    components,
    parse(bag) {
      const out: Record<string, unknown> = {};
      for (const key of Object.keys(bag)) {
        const schema = components[key];
        if (!schema) throw new Error(`Unknown component "${key}" on entity "${name}"`);
        out[key] = schema.parse(bag[key]);
      }
      return out as Bag<C>;
    },
  };
}

export interface Query<C extends ComponentMap> {
  /** Entity must own all of these components. */
  with?: (keyof C & string)[];
  without?: (keyof C & string)[];
  where?: (entity: Entity<C>) => boolean;
  /** Sort by a field of a component, e.g. { component: 'Task', field: 'due' }. */
  sort?: { component: keyof C & string; field: string; dir?: 'asc' | 'desc' };
}

function readField(data: object, component: string, field: string): unknown {
  const bag = (data as Record<string, unknown>)[component];
  return bag && typeof bag === 'object' ? (bag as Record<string, unknown>)[field] : undefined;
}

function cmp(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

export function runQuery<C extends ComponentMap>(
  entities: readonly Entity<C>[],
  q: Query<C> = {},
): Entity<C>[] {
  const out = entities.filter((e) => {
    const has = (k: string) => (e.data as Record<string, unknown>)[k] !== undefined;
    if (q.with?.some((k) => !has(k))) return false;
    if (q.without?.some(has)) return false;
    return q.where ? q.where(e) : true;
  });
  const s = q.sort;
  if (s) {
    const sign = s.dir === 'desc' ? -1 : 1;
    out.sort(
      (a, b) =>
        sign *
        cmp(readField(a.data, s.component, s.field), readField(b.data, s.component, s.field)),
    );
  }
  return out;
}

export interface World<C extends ComponentMap> {
  def: EntityDef<C>;
  all(): readonly Entity<C>[];
  get(id: string): Entity<C> | undefined;
  insert(bag: Record<string, unknown>, id?: string): Entity<C>;
  /** Replace or add one component, validated. */
  set<K extends keyof C & string>(id: string, component: K, value: unknown): void;
  /** Merge fields into one component, validated as a whole. */
  patch<K extends keyof C & string>(
    id: string,
    component: K,
    fields: Record<string, unknown>,
  ): void;
  unset<K extends keyof C & string>(id: string, component: K): void;
  remove(id: string): void;
  query(q?: Query<C>): Entity<C>[];
  subscribe(fn: () => void): () => void;
}

let counter = 0;

export function createWorld<C extends ComponentMap>(
  def: EntityDef<C>,
  seed: Record<string, unknown>[] = [],
): World<C> {
  let list: Entity<C>[] = [];
  const listeners = new Set<() => void>();
  const emit = () => {
    list = [...list];
    for (const l of listeners) l();
  };
  const find = (id: string) => list.find((e) => e.id === id);
  const world: World<C> = {
    def,
    all: () => list,
    get: find,
    insert(bag, id = `${def.name}-${++counter}`) {
      const entity: Entity<C> = { id, data: def.parse(bag) };
      list.push(entity);
      emit();
      return entity;
    },
    set(id, component, value) {
      const e = find(id);
      if (!e) throw new Error(`No entity ${id}`);
      const parsed = def.parse({ [component]: value });
      list = list.map((x) => (x === e ? { id, data: { ...x.data, ...parsed } } : x));
      for (const l of listeners) l();
    },
    patch(id, component, fields) {
      const e = find(id);
      if (!e) throw new Error(`No entity ${id}`);
      const current = (e.data as Record<string, unknown>)[component];
      world.set(id, component, { ...(current as object), ...fields });
    },
    unset(id, component) {
      list = list.map((x) => {
        if (x.id !== id) return x;
        const data = { ...x.data };
        delete data[component];
        return { id, data };
      });
      for (const l of listeners) l();
    },
    remove(id) {
      list = list.filter((e) => e.id !== id);
      emit();
    },
    query: (q) => runQuery(list, q),
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
  for (const bag of seed) world.insert(bag);
  return world;
}

/** Re-render when the world changes; returns the entities matching the query. */
export function useQuery<C extends ComponentMap>(world: World<C>, q?: Query<C>): Entity<C>[] {
  const snapshot = useSyncExternalStore(world.subscribe, world.all, world.all);
  return runQuery(snapshot, q);
}

/** Flatten an entity into a row of "Component.field" keys, handy for tables. */
export function flatten<C extends ComponentMap>(e: Entity<C>): Record<string, unknown> {
  const row: Record<string, unknown> = { id: e.id };
  for (const [comp, bag] of Object.entries(e.data)) {
    if (bag && typeof bag === 'object') {
      for (const [k, v] of Object.entries(bag)) row[`${comp}.${k}`] = v;
    }
  }
  return row;
}

export { readField };
