import { describe, expect, it } from 'vitest';
import { formatLogLine } from './requestLog';
import { LOG_CAPACITY, LogRing } from './ring';

describe('LogRing', () => {
  it('keeps at most LOG_CAPACITY lines and drops the oldest first', () => {
    const ring = new LogRing();
    for (let i = 0; i < LOG_CAPACITY + 50; i++) ring.append(`line ${i}`);
    const all = ring.tail(1000);
    expect(all).toHaveLength(LOG_CAPACITY);
    expect(all[0]).toBe('line 50');
    expect(all.at(-1)).toBe(`line ${LOG_CAPACITY + 49}`);
  });

  it('returns the last n lines, oldest first', () => {
    const ring = new LogRing();
    for (const l of ['a', 'b', 'c', 'd']) ring.append(l);
    expect(ring.tail(2)).toEqual(['c', 'd']);
    expect(ring.tail(0)).toEqual([]);
    expect(ring.tail(10)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('formatLogLine', () => {
  it('writes time, method, path, status and duration only', () => {
    const line = formatLogLine({
      time: '2026-12-17T10:00:00.000Z',
      method: 'GET',
      path: '/design/api/health',
      status: 200,
      ms: 12,
    });
    expect(line).toBe('2026-12-17T10:00:00.000Z GET /design/api/health 200 12ms');
    expect(line).not.toContain('?');
  });
});
