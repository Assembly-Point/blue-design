import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createWorld, defineEntity, flatten } from './entity';

const Task = defineEntity('task', {
  Title: z.object({ text: z.string().min(1) }),
  Status: z.object({ value: z.enum(['todo', 'doing', 'done']) }),
  Due: z.object({ date: z.string() }),
});

describe('entity model', () => {
  it('validates components on insert', () => {
    const w = createWorld(Task);
    expect(() => w.insert({ Title: { text: '' } })).toThrow();
    expect(() => w.insert({ Nope: {} })).toThrow(/Unknown component/);
    expect(w.insert({ Title: { text: 'a' } }).data.Title?.text).toBe('a');
  });

  it('queries by presence, predicate and sort', () => {
    const w = createWorld(Task, [
      { Title: { text: 'b' }, Status: { value: 'todo' }, Due: { date: '2026-02-01' } },
      { Title: { text: 'a' }, Status: { value: 'done' }, Due: { date: '2026-01-01' } },
      { Title: { text: 'c' } },
    ]);
    expect(w.query({ with: ['Status'] })).toHaveLength(2);
    expect(w.query({ without: ['Status'] })).toHaveLength(1);
    const sorted = w.query({ with: ['Due'], sort: { component: 'Due', field: 'date' } });
    expect(sorted.map((e) => e.data.Title?.text)).toEqual(['a', 'b']);
    const desc = w.query({ sort: { component: 'Title', field: 'text', dir: 'desc' } });
    expect(desc.map((e) => e.data.Title?.text)).toEqual(['c', 'b', 'a']);
  });

  it('patches, notifies and flattens', () => {
    const w = createWorld(Task, [{ Title: { text: 'x' }, Status: { value: 'todo' } }]);
    let calls = 0;
    w.subscribe(() => calls++);
    const id = w.all()[0]?.id ?? '';
    w.patch(id, 'Status', { value: 'doing' });
    expect(calls).toBe(1);
    expect(() => w.patch(id, 'Status', { value: 'bogus' })).toThrow();
    expect(flatten(w.get(id) as never)['Status.value']).toBe('doing');
    w.unset(id, 'Status');
    expect(w.get(id)?.data.Status).toBeUndefined();
  });
});
