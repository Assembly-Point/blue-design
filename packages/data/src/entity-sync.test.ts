import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createWorld, defineEntity } from './entity';
import { applyChanges, type Change, diffEntities, recordChanges } from './entity-sync';

const Task = defineEntity('task', {
  Title: z.object({ text: z.string().min(1) }),
  Status: z.object({ value: z.enum(['todo', 'doing', 'done']) }),
});

const titles = (w: { all(): readonly { id: string; data: { Title?: { text: string } } }[] }) =>
  w.all().map((e) => [e.id, e.data.Title?.text]);

describe('entity change sync', () => {
  it('reports adds, edits and removes as changes', () => {
    const w = createWorld(Task, [{ Title: { text: 'a' } }]);
    const got: Change[][] = [];
    recordChanges(w, (c) => got.push(c));
    const id = w.all()[0]?.id ?? '';
    w.patch(id, 'Title', { text: 'b' });
    w.insert({ Title: { text: 'c' } }, 'new');
    w.remove(id);
    expect(got.map((c) => c.map((x) => x.op))).toEqual([['upsert'], ['upsert'], ['remove']]);
    expect(got[1]).toEqual([{ op: 'upsert', id: 'new', data: { Title: { text: 'c' } } }]);
  });

  it('diffEntities is empty when nothing changed', () => {
    const w = createWorld(Task, [{ Title: { text: 'a' } }]);
    expect(diffEntities(w.all(), w.all())).toEqual([]);
  });

  it('replays changes on another world so both match', () => {
    const a = createWorld(Task, [{ Title: { text: 'a' }, Status: { value: 'todo' } }]);
    const b = createWorld(Task, []);
    applyChanges(b, diffEntities([], a.all()));
    const sent: Change[] = [];
    recordChanges(a, (c) => sent.push(...c));
    const id = a.all()[0]?.id ?? '';
    a.unset(id, 'Status');
    a.insert({ Title: { text: 'z' } }, 'z1');
    applyChanges(b, sent);
    expect(titles(b)).toEqual(titles(a));
    expect(b.get(id)?.data.Status).toBeUndefined();
  });

  it('rejects invalid changes without touching the world', () => {
    const w = createWorld(Task, [{ Title: { text: 'keep' } }]);
    const before = w.all();
    expect(() =>
      applyChanges(w, [
        { op: 'upsert', id: 'x', data: { Title: { text: 'ok' } } },
        { op: 'upsert', id: 'y', data: { Title: { text: '' } } },
      ]),
    ).toThrow();
    expect(w.all()).toBe(before);
  });

  it('does not echo applied changes back to the recorder', () => {
    const w = createWorld(Task, []);
    const got: Change[][] = [];
    recordChanges(w, (c) => got.push(c));
    applyChanges(w, [{ op: 'upsert', id: 'r', data: { Title: { text: 'remote' } } }]);
    expect(got).toEqual([]);
    w.patch('r', 'Title', { text: 'local' });
    expect(got).toHaveLength(1);
  });

  it('ignores removes of unknown ids', () => {
    const w = createWorld(Task, []);
    expect(applyChanges(w, [{ op: 'remove', id: 'nope' }])).toBe(1);
    expect(w.all()).toHaveLength(0);
  });
});
