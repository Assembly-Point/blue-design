import { describe, expect, it } from 'vitest';
import { incidentsOf } from './incidents';

const M = 60_000;

describe('incidentsOf', () => {
  it('returns no incidents when every sample is ok or unknown', () => {
    expect(
      incidentsOf([
        { state: 'ok', ts: 0 },
        { state: 'unknown', ts: M },
      ]),
    ).toEqual([]);
  });

  it('groups consecutive bad samples and keeps the worst state', () => {
    const out = incidentsOf([
      { state: 'ok', ts: 0 },
      { state: 'warn', ts: 5 * M },
      { state: 'down', ts: 10 * M },
      { state: 'warn', ts: 15 * M },
      { state: 'ok', ts: 20 * M },
    ]);
    expect(out).toEqual([{ start: 5 * M, end: 15 * M, state: 'down' }]);
  });

  it('lists the newest incident first and keeps an open one at its last sample', () => {
    const out = incidentsOf([
      { state: 'down', ts: 0 },
      { state: 'ok', ts: M },
      { state: 'warn', ts: 2 * M },
      { state: 'warn', ts: 3 * M },
    ]);
    expect(out).toEqual([
      { start: 2 * M, end: 3 * M, state: 'warn' },
      { start: 0, end: 0, state: 'down' },
    ]);
  });
});
