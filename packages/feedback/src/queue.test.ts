import { describe, expect, it } from 'vitest';
import { createPendingQueue } from './queue';

describe('pending queue', () => {
  it('flushes in order and empties', async () => {
    const q = createPendingQueue<number>();
    q.add(1);
    q.add(2);
    const out: number[] = [];
    expect(await q.flush(async (n) => void out.push(n))).toBe(2);
    expect(out).toEqual([1, 2]);
    expect(q.count()).toBe(0);
  });
  it('stops at the first failure and keeps the rest', async () => {
    const q = createPendingQueue([1, 2, 3]);
    const sent = await q.flush(async (n) => {
      if (n === 2) throw new Error('x');
    });
    expect(sent).toBe(1);
    expect(q.getState()).toEqual([2, 3]);
  });
});
