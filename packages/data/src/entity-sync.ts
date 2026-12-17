import type { ComponentMap, Entity, World } from './entity';

/** One change to a world: an entity was added or edited (upsert, full data) or removed. */
export type Change =
  { op: 'upsert'; id: string; data: Record<string, unknown> } | { op: 'remove'; id: string };

/** Worlds currently being written by applyChanges, so a recorder does not echo them back. */
const applying = new WeakSet<object>();

/** The changes that turn `before` into `after`. Entities are immutable, so reference equality finds edits. */
export function diffEntities<C extends ComponentMap>(
  before: readonly Entity<C>[],
  after: readonly Entity<C>[],
): Change[] {
  const prev = new Map(before.map((e) => [e.id, e]));
  const out: Change[] = [];
  const seen = new Set<string>();
  for (const e of after) {
    seen.add(e.id);
    if (prev.get(e.id) !== e)
      out.push({ op: 'upsert', id: e.id, data: e.data as Record<string, unknown> });
  }
  for (const id of prev.keys()) if (!seen.has(id)) out.push({ op: 'remove', id });
  return out;
}

/**
 * Report every local change as a list of Changes (for a sync queue, an export file or a server).
 * Changes made by applyChanges on the same world are not reported again.
 * Returns the unsubscribe function.
 */
export function recordChanges<C extends ComponentMap>(
  world: World<C>,
  onChange: (changes: Change[]) => void,
): () => void {
  let last = [...world.all()];
  return world.subscribe(() => {
    const now = [...world.all()];
    if (applying.has(world)) {
      last = now;
      return;
    }
    const changes = diffEntities(last, now);
    last = now;
    if (changes.length) onChange(changes);
  });
}

/**
 * Apply remote changes to a world. Every upsert is validated before anything is written,
 * so a bad change throws and leaves the world untouched. Unknown removes are ignored.
 * Returns the number of changes applied.
 */
export function applyChanges<C extends ComponentMap>(
  world: World<C>,
  changes: readonly Change[],
): number {
  for (const c of changes) if (c.op === 'upsert') world.def.parse(c.data);
  applying.add(world);
  try {
    for (const c of changes) {
      if (c.op === 'remove') {
        if (world.get(c.id)) world.remove(c.id);
        continue;
      }
      const existing = world.get(c.id);
      if (!existing) {
        world.insert(c.data, c.id);
        continue;
      }
      for (const key of Object.keys(existing.data)) {
        if (!(key in c.data)) world.unset(c.id, key as keyof C & string);
      }
      for (const [key, value] of Object.entries(c.data)) {
        world.set(c.id, key as keyof C & string, value);
      }
    }
  } finally {
    applying.delete(world);
  }
  return changes.length;
}
