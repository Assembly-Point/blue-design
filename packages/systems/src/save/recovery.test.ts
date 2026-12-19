// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { defineDocFormat } from './doc-file';
import {
  createCrashGuard,
  createRecentFiles,
  createRestorePoints,
  type RecoveryStore,
} from './recovery';

/** An in-memory store that can be told to refuse writes above a size, like a full localStorage. */
function memoryStore(
  limit = Number.POSITIVE_INFINITY,
): RecoveryStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      if (value.length > limit) throw new DOMException('full', 'QuotaExceededError');
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

describe('defineDocFormat', () => {
  const format = defineDocFormat<{ nodes: string[] }>({
    format: 'test-doc',
    version: 2,
    extension: '.td.json',
    validate: (data) =>
      Array.isArray((data as { nodes?: unknown }).nodes) ? (data as { nodes: string[] }) : null,
    migrations: { 1: (data) => ({ nodes: (data as { items: string[] }).items }) },
    legacy: (json) => (Array.isArray(json) ? { nodes: json as string[] } : null),
  });

  it('round-trips a document', () => {
    const parsed = format.parse(format.serialize({ nodes: ['a'] }, 5));
    expect(parsed).toEqual({
      ok: true,
      data: { nodes: ['a'] },
      version: 2,
      savedAt: 5,
      upgraded: false,
    });
  });

  it('upgrades version 1 files and reads bare legacy exports', () => {
    const v1 = JSON.stringify({ format: 'test-doc', version: 1, data: { items: ['x'] } });
    expect(format.parse(v1)).toMatchObject({ ok: true, data: { nodes: ['x'] }, upgraded: true });
    expect(format.parse('["y"]')).toMatchObject({ ok: true, data: { nodes: ['y'] }, version: 0 });
  });

  it('refuses other apps, newer files and broken text with a reason', () => {
    expect(format.parse('{nope')).toEqual({ ok: false, reason: 'not-json' });
    expect(format.parse('{"format":"other","version":1,"data":{}}')).toEqual({
      ok: false,
      reason: 'not-ours',
    });
    expect(format.parse('{"format":"test-doc","version":9,"data":{}}')).toEqual({
      ok: false,
      reason: 'too-new',
      version: 9,
    });
    expect(format.parse('{"format":"test-doc","version":2,"data":{}}')).toMatchObject({
      ok: false,
      reason: 'invalid',
    });
  });

  it('names files without doubling the extension', () => {
    expect(format.fileName('Board')).toBe('Board.td.json');
    expect(format.fileName('Board.td.json')).toBe('Board.td.json');
    expect(format.fileName('Board.json')).toBe('Board.td.json');
    expect(format.fileName('  ')).toBe('test-doc.td.json');
  });
});

describe('restore points', () => {
  it('keeps newest first, skips duplicates and caps the list', () => {
    let clock = 0;
    const points = createRestorePoints<number>(memoryStore(), {
      key: 'k',
      max: 3,
      now: () => ++clock,
    });
    points.add('timer', 1);
    expect(points.add('timer', 1)).toBeNull();
    points.add('before-import', 2);
    points.add('exit', 3);
    points.add('crash', 4);
    expect(points.list().map((point) => [point.reason, point.data])).toEqual([
      ['crash', 4],
      ['exit', 3],
      ['before-import', 2],
    ]);
  });

  it('drops the oldest when storage is full instead of losing the new one', () => {
    const store = memoryStore(200);
    let clock = 0;
    const points = createRestorePoints<string>(store, { key: 'k', now: () => ++clock });
    for (const value of ['aaaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc', 'dddddddddd'])
      points.add('timer', value);
    const kept = points.list().map((point) => point.data);
    expect(kept[0]).toBe('dddddddddd');
    expect(kept.length).toBeLessThan(4);
  });

  it('survives a corrupt value', () => {
    const store = memoryStore();
    store.setItem('k', '{broken');
    expect(createRestorePoints(store, { key: 'k' }).list()).toEqual([]);
  });
});

describe('crash guard', () => {
  it('reports a crash only when the last visit stayed open and went quiet', () => {
    const store = memoryStore();
    let clock = 1000;
    const guard = createCrashGuard(store, { key: 's', beatMs: 1000, now: () => clock });
    expect(guard.open()).toBe(false);
    guard.close();
    clock += 60_000;
    expect(guard.open()).toBe(false);
    // The tab dies here: no close().
    clock += 60_000;
    const next = createCrashGuard(store, { key: 's', beatMs: 1000, now: () => clock });
    expect(next.open()).toBe(true);
    next.close();
  });
});

describe('recent files', () => {
  it('moves a reopened file to the top, ignoring case', () => {
    let clock = 0;
    const recent = createRecentFiles(memoryStore(), { key: 'r', max: 2, now: () => ++clock });
    recent.touch('A.json');
    recent.touch('B.json');
    recent.touch('a.JSON');
    expect(recent.list().map((file) => file.name)).toEqual(['a.JSON', 'B.json']);
  });
});
