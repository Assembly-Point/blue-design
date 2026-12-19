import { describe, expect, it } from 'vitest';
import { IDLE_MS, newEvents, nextRefresh, verdict } from './pr-queue-lib.mjs';

const now = Date.parse('2026-12-19T19:00:00Z');
const pr = (over = {}) => ({
  number: 1,
  headRefOid: 'abc',
  author: { login: 'AldeRoberge' },
  isDraft: false,
  isCrossRepository: false,
  mergeable: 'MERGEABLE',
  updatedAt: new Date(now).toISOString(),
  statusCheckRollup: [{ name: 'check', conclusion: 'SUCCESS', startedAt: '2026-12-19T18:00:00Z' }],
  ...over,
});

describe('verdict', () => {
  it('is ready only when green and mergeable', () => {
    expect(verdict(pr())).toBe('ready');
    expect(verdict(pr({ mergeable: 'UNKNOWN' }))).toBe('waiting');
    expect(verdict(pr({ statusCheckRollup: [] }))).toBe('waiting');
    expect(verdict(pr({ statusCheckRollup: [{ name: 'check', conclusion: '' }] }))).toBe('waiting');
    expect(verdict(pr({ statusCheckRollup: [{ name: 'check', conclusion: 'CANCELLED' }] }))).toBe(
      'waiting',
    );
  });

  it('never runs code from a fork or an unknown author', () => {
    expect(verdict(pr({ isCrossRepository: true }))).toBe('foreign');
    expect(verdict(pr({ author: { login: 'someone' } }))).toBe('foreign');
  });

  it('trusts the newest run of a check', () => {
    const old = { name: 'check', conclusion: 'FAILURE', startedAt: '2026-12-19T17:00:00Z' };
    expect(verdict(pr({ statusCheckRollup: [...pr().statusCheckRollup, old] }))).toBe('ready');
    expect(verdict(pr({ statusCheckRollup: [old] }))).toBe('red');
  });
});

describe('nextRefresh', () => {
  const stale = (number) => pr({ number, headRefOid: `s${number}`, mergeable: 'CONFLICTING' });
  const later = now + IDLE_MS;

  it('takes the oldest conflict, one at a time', () => {
    expect(nextRefresh([stale(5), stale(3)], undefined, [], later).number).toBe(3);
    const running = pr({ number: 9, headRefOid: 'run', mergeable: 'UNKNOWN' });
    expect(nextRefresh([stale(3), running], 'run', [], later)).toBeUndefined();
  });

  it('lets a ready pull request merge first and leaves active branches alone', () => {
    expect(nextRefresh([stale(3), pr({ number: 4 })], undefined, [], later)).toBeUndefined();
    expect(nextRefresh([stale(3)], undefined, [], now)).toBeUndefined();
  });

  it('is not held up by a pull request that failed its test or really conflicts', () => {
    const failed = pr({ number: 1, headRefOid: 'bad' });
    expect(nextRefresh([failed, stale(2), stale(3)], undefined, ['bad', 's2'], later).number).toBe(
      3,
    );
  });
});

describe('newEvents', () => {
  it('reports each commit once', () => {
    const [first] = newEvents([pr()], [], now);
    expect(first.what).toBe('ready');
    expect(newEvents([pr()], [first.key], now)).toEqual([]);
    expect(newEvents([pr({ headRefOid: 'def' })], [first.key], now)).toHaveLength(1);
  });

  it('leaves a fresh conflict to the session that owns the branch', () => {
    const conflict = pr({ mergeable: 'CONFLICTING' });
    expect(newEvents([conflict], [], now)).toEqual([]);
    expect(newEvents([conflict], [], now + IDLE_MS)[0].what).toBe('conflict');
  });
});
