import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Queue } from './taskq-lib.mjs';

const fresh = () => new Queue(fs.mkdtempSync(path.join(os.tmpdir(), 'taskq-')));

describe('taskq', () => {
  it('claims by priority and kind, never twice', () => {
    const q = fresh();
    q.create({ kind: 'implement', title: 'low', priority: 3 });
    const hi = q.create({ kind: 'implement', title: 'high', priority: 1 });
    q.create({ kind: 'scout', title: 'other kind' });
    expect(q.claim('implement', 'a')?.id).toBe(hi);
    expect(q.claim('implement', 'b')?.meta.title).toBe('low');
    expect(q.claim('implement', 'c')).toBeNull();
  });

  it('refuses a second claim while the agent still holds a task', () => {
    const q = fresh();
    q.create({ kind: 'implement', title: 'one' });
    q.create({ kind: 'implement', title: 'two' });
    const first = q.claim('implement', 'a');
    expect(q.claim('implement', 'a')).toEqual({ busy: first.id });
    q.finish(first.id, { retro: 'ok' });
    expect(q.claim('implement', 'a')?.meta.title).toBe('two');
  });

  it('reaps stale and late tasks, retires after three attempts', () => {
    const q = fresh();
    const id = q.create({ kind: 'implement', title: 'stuck' });
    const t0 = new Date('2026-12-17T20:00:00Z');
    for (let n = 0; n < 3; n++) {
      q.claim('implement', 'h', new Date(t0.getTime() + n * 3600000));
      const later = new Date(t0.getTime() + n * 3600000 + 11 * 60000);
      expect(q.reap(later)).toHaveLength(1);
    }
    expect(q.find(id)).toBe('completed');
    expect(q.read('completed', id).meta.status).toBe('failed');
  });

  it('a heartbeat keeps a task alive and finish records the retro', () => {
    const q = fresh();
    const id = q.create({ kind: 'scout', title: 'alive' });
    const t0 = new Date('2026-12-17T20:00:00Z');
    q.claim('scout', 'h', t0);
    q.beat(id, '$& still going', new Date(t0.getTime() + 8 * 60000));
    expect(q.reap(new Date(t0.getTime() + 15 * 60000))).toHaveLength(0);
    q.finish(id, { retro: 'WISH: a faster shot tool' });
    const done = q.read('completed', id);
    expect(done.body).toContain('WISH: a faster shot tool');
    expect(done.body).toContain('$& still going');
  });
});
