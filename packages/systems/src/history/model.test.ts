import { memoryAdapter } from '@blue-design/core/storage';
import { describe, expect, it } from 'vitest';
import {
  appendEntry,
  currentValue,
  diffVersions,
  filterEntries,
  type HistoryEntry,
  loadHistory,
  localDay,
  parseHistory,
  recordChange,
  restoreVersion,
} from './model';

const base = (over: Partial<HistoryEntry>): HistoryEntry => ({
  id: 'x',
  at: new Date(2026, 11, 10, 12).getTime(),
  who: 'this device',
  type: 'settings',
  subject: 'settings.theme',
  before: 'light',
  after: 'dark',
  ...over,
});

describe('appendEntry', () => {
  it('adds at the end and never changes the input list', () => {
    const first = [base({ id: 'a' })];
    const next = appendEntry(
      first,
      { who: 'u', type: 'content', subject: 's', before: 1, after: 2 },
      5,
      'b',
    );
    expect(first).toHaveLength(1);
    expect(next.map((e) => e.id)).toEqual(['a', 'b']);
    expect(next[1]).toMatchObject({ at: 5, after: 2 });
  });
});

describe('parseHistory', () => {
  it('drops unreadable data instead of throwing', () => {
    expect(parseHistory('not json')).toEqual([]);
    expect(parseHistory('{"a":1}')).toEqual([]);
    expect(parseHistory(JSON.stringify([base({}), { id: 3 }]))).toHaveLength(1);
  });
});

describe('recordChange and loadHistory', () => {
  it('persists entries through the adapter', () => {
    const adapter = memoryAdapter();
    recordChange(
      { who: 'u', type: 'settings', subject: 'settings.lang', before: 'fr', after: 'en' },
      adapter,
    );
    recordChange(
      { who: 'u', type: 'settings', subject: 'settings.lang', before: 'en', after: 'fr' },
      adapter,
    );
    expect(loadHistory(adapter).map((e) => e.after)).toEqual(['en', 'fr']);
  });
});

describe('filterEntries', () => {
  const list = [
    base({ id: '1', who: 'ann', type: 'settings', at: new Date(2026, 0, 5, 9).getTime() }),
    base({ id: '2', who: 'bob', type: 'content', at: new Date(2026, 0, 20, 9).getTime() }),
    base({ id: '3', who: 'ann', type: 'content', at: new Date(2026, 1, 1, 9).getTime() }),
  ];
  it('filters by person, type and inclusive date range', () => {
    expect(filterEntries(list, { who: 'ann' }).map((e) => e.id)).toEqual(['1', '3']);
    expect(filterEntries(list, { type: 'content', who: 'ann' }).map((e) => e.id)).toEqual(['3']);
    expect(filterEntries(list, { from: '2026-01-05', to: '2026-01-20' }).map((e) => e.id)).toEqual([
      '1',
      '2',
    ]);
    expect(localDay(list[0]?.at ?? 0)).toBe('2026-01-05');
  });
});

describe('diffVersions', () => {
  it('reports every field and marks the changed ones', () => {
    const d = diffVersions({ theme: 'dark', size: 2 }, { theme: 'dark', size: 3 });
    expect(d.find((f) => f.field === 'theme')?.changed).toBe(false);
    expect(d.find((f) => f.field === 'size')).toMatchObject({
      left: '2',
      right: '3',
      changed: true,
    });
  });
  it('compares non-object versions as one value field', () => {
    expect(diffVersions('a', 'b')).toEqual([
      { field: 'value', left: 'a', right: 'b', changed: true },
    ]);
  });
});

describe('restoreVersion', () => {
  it('appends a restore entry that makes the old value current again, and can be undone', () => {
    let list = [base({ id: 'a', before: 'light', after: 'dark' })];
    list = restoreVersion(list, 'settings.theme', 'light', 'u', 9);
    expect(currentValue(list, 'settings.theme')).toBe('light');
    expect(list[1]).toMatchObject({ type: 'restore', before: 'dark', after: 'light' });
    list = restoreVersion(list, 'settings.theme', 'dark', 'u', 10);
    expect(currentValue(list, 'settings.theme')).toBe('dark');
    expect(list).toHaveLength(3);
  });
});
