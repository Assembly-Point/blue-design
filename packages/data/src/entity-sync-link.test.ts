import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createWorld, defineEntity } from './entity';
import type { KeyValueStore } from './entity-store';
import { restoreWorld } from './entity-store';
import type { Change } from './entity-sync';
import { connectWorldSync, type SyncTransport } from './entity-sync-link';

const Task = defineEntity('task', {
  Title: z.object({ text: z.string().min(1) }),
});

function memoryStore(): KeyValueStore & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

function fakeTransport() {
  const sent: Change[][] = [];
  let remote: ((c: Change[]) => void) | undefined;
  const transport: SyncTransport = {
    send: (c) => sent.push(c),
    onRemote: (h) => {
      remote = h;
      return () => {
        remote = undefined;
      };
    },
  };
  return { transport, sent, deliver: (c: Change[]) => remote?.(c) };
}

describe('connectWorldSync', () => {
  it('saves local edits and sends them out', () => {
    const store = memoryStore();
    const world = createWorld(Task, []);
    const { transport, sent } = fakeTransport();
    connectWorldSync(world, store, 'tasks', transport);

    world.insert({ Title: { text: 'write' } }, 't1');

    expect(sent).toHaveLength(1);
    expect(sent[0]).toEqual([{ op: 'upsert', id: 't1', data: { Title: { text: 'write' } } }]);
    const restored = restoreWorld(Task, store, 'tasks');
    expect(restored.get('t1')?.data).toEqual({ Title: { text: 'write' } });
  });

  it('applies remote changes and does not echo them back', () => {
    const store = memoryStore();
    const world = createWorld(Task, []);
    const { transport, sent, deliver } = fakeTransport();
    connectWorldSync(world, store, 'tasks', transport);

    deliver([{ op: 'upsert', id: 'r1', data: { Title: { text: 'remote' } } }]);

    expect(world.get('r1')?.data).toEqual({ Title: { text: 'remote' } });
    expect(sent).toHaveLength(0);
    expect(restoreWorld(Task, store, 'tasks').get('r1')).toBeDefined();
  });

  it('ignores an invalid remote change and reports it without touching the world', () => {
    const store = memoryStore();
    const world = createWorld(Task, []);
    const { transport, deliver } = fakeTransport();
    const errors: unknown[] = [];
    connectWorldSync(world, store, 'tasks', transport, (e) => errors.push(e));

    deliver([{ op: 'upsert', id: 'bad', data: { Title: { text: '' } } }]);

    expect(world.get('bad')).toBeUndefined();
    expect(errors).toHaveLength(1);
  });

  it('stops every link when the returned function runs', () => {
    const store = memoryStore();
    const world = createWorld(Task, []);
    const { transport, sent } = fakeTransport();
    const stop = connectWorldSync(world, store, 'tasks', transport);
    stop();
    store.map.clear();

    world.insert({ Title: { text: 'later' } }, 't2');

    expect(sent).toHaveLength(0);
    expect(store.map.size).toBe(0);
  });
});
