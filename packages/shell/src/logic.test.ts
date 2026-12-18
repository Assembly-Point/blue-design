import { describe, expect, it, vi } from 'vitest';
import { ciEtaSeconds, ciProgress, isActive, median } from './ci-progress';
import { bannerLines, printBanner } from './console-banner';
import { buildExport, wipeAll } from './data-ops';
import { copyForAi, createLog, filterByLevel } from './debug-log';
import { resizePanel, visibleTabs } from './layout-math';
import {
  defaultMixer,
  effectiveGain,
  loadMixer,
  saveMixer,
  setBusGain,
  setMaster,
  toggleBusMute,
  toggleMute,
} from './mixer';
import { nextIndex, searchSettings, sectionFromSearch, withSection } from './settings-nav';
import { isNewer } from './version';

describe('mixer', () => {
  const ids = ['music', 'sfx'];
  it('multiplies master by bus and clamps', () => {
    let s = setMaster(defaultMixer(ids), 0.5);
    s = setBusGain(s, 'sfx', 4);
    expect(effectiveGain(s, 'sfx')).toBe(0.5);
    s = setBusGain(s, 'music', 0.5);
    expect(effectiveGain(s, 'music')).toBe(0.25);
  });
  it('mute silences all, bus mute only that bus', () => {
    const s = toggleBusMute(defaultMixer(ids), 'music');
    expect(effectiveGain(s, 'music')).toBe(0);
    expect(effectiveGain(s, 'sfx')).toBeGreaterThan(0);
    expect(effectiveGain(toggleMute(s), 'sfx')).toBe(0);
  });
  it('persists and survives garbage', () => {
    const s = setMaster(defaultMixer(ids), 0.3);
    saveMixer(s);
    expect(loadMixer(ids).master).toBe(0.3);
    expect(setBusGain(s, 'music', Number.NaN).buses.music).toBe(0);
  });
});

describe('ci progress', () => {
  const past = [100_000, 300_000, 200_000];
  it('median', () => expect(median(past)).toBe(200_000));
  it('caps at 0.95 while running', () => {
    const run = { id: 1, status: 'running' as const, startedAt: 0 };
    expect(ciProgress(run, past, 1_000_000)).toBe(0.95);
    expect(ciProgress(run, past, 100_000)).toBe(0.5);
    expect(ciEtaSeconds(run, past, 1_000_000)).toBe(0);
    expect(ciEtaSeconds(run, past, 100_000)).toBe(100);
  });
  it('queued is 0, done is 1, unknown history has no ETA', () => {
    expect(ciProgress({ id: 1, status: 'queued' }, past, 5)).toBe(0);
    expect(ciProgress({ id: 1, status: 'done' }, past, 5)).toBe(1);
    expect(ciEtaSeconds({ id: 1, status: 'running', startedAt: 0 }, [], 5)).toBeNull();
    expect(isActive({ id: 1, status: 'done' })).toBe(false);
    expect(isActive(null)).toBe(false);
  });
});

describe('versions', () => {
  it('compares dotted versions', () => {
    expect(isNewer('1.10.0', '1.9.9')).toBe(true);
    expect(isNewer('1.0.0', '1.0.0')).toBe(false);
    expect(isNewer('0.9', '1.0.0')).toBe(false);
  });
});

describe('debug log', () => {
  it('filters by level, caps, and copies for AI', () => {
    const log = createLog(2);
    log.add('debug', 'a', 'one', 0);
    log.add('warn', 'b', 'two', 0);
    log.add('error', 'c', 'three', 0);
    expect(log.all()).toHaveLength(2);
    const warn = filterByLevel(log.all(), 'error');
    expect(warn.map((e) => e.msg)).toEqual(['three']);
    const text = copyForAi(log.all(), { app: 'x' });
    expect(text).toContain('app: x');
    expect(text).toContain('WARN  b          two');
  });
});

describe('banner', () => {
  it('has title with version and rows', () => {
    const l = bannerLines({
      name: 'Blue Design',
      version: '1.2.3',
      build: '9',
      rows: { URL: 'x' },
      art: true,
    });
    expect(l.some((x) => x.includes('v1.2.3 build 9'))).toBe(true);
    expect(l.some((x) => x.startsWith('  URL        x'))).toBe(true);
  });
  it('never throws', () => {
    const sink = vi.fn(() => {
      throw new Error('no console');
    });
    expect(printBanner({ name: 'x' }, sink)).toBe(false);
  });
});

describe('settings nav', () => {
  it('round trips the section in the URL and keeps other params', () => {
    expect(sectionFromSearch('?a=1&settings=data')).toBe('data');
    expect(sectionFromSearch('?settings=nope')).toBeNull();
    expect(withSection('?a=1', 'debug')).toBe('?a=1&settings=debug');
    expect(withSection('?a=1&settings=debug', null)).toBe('?a=1');
  });
  it('keyboard wraps', () => {
    expect(nextIndex('ArrowDown', 6, 7)).toBe(0);
    expect(nextIndex('ArrowUp', 0, 7)).toBe(6);
    expect(nextIndex('End', 0, 7)).toBe(6);
    expect(nextIndex('x', 3, 7)).toBe(3);
  });
  it('fuzzy finds across accents', () => {
    const idx = [
      { id: 'theme', section: 'appearance' as const, label: 'Thème', keywords: 'dark light' },
      { id: 'lang', section: 'language' as const, label: 'Langue' },
    ];
    expect(searchSettings(idx, 'theme')[0]?.id).toBe('theme');
    expect(searchSettings(idx, 'zzz')).toHaveLength(0);
    expect(searchSettings(idx, '')).toHaveLength(2);
  });
});

describe('layout', () => {
  it('clamps resize', () => expect(resizePanel(200, 500, 160, 480)).toBe(480));
  it('collapses highest priority number first and keeps the active tab', () => {
    const tabs = [
      { id: 'a', priority: 0, width: 100 },
      { id: 'b', priority: 1, width: 100 },
      { id: 'c', priority: 2, width: 100 },
    ];
    expect(visibleTabs(tabs, 400, 'a').overflow).toEqual([]);
    const r = visibleTabs(tabs, 260, 'a');
    expect(r.visible).toEqual(['a', 'b']);
    expect(r.overflow).toEqual(['c']);
    expect(visibleTabs(tabs, 260, 'c').visible).toEqual(['a', 'c']);
  });
});

describe('data ops', () => {
  it('export records a failing source', async () => {
    const f = await buildExport('x', [
      { name: 'ok', read: () => 1 },
      { name: 'bad', read: () => Promise.reject(new Error('boom')) },
    ]);
    expect(f.data.ok).toBe(1);
    expect(f.data.bad).toEqual({ error: 'boom' });
  });
  it('wipe awaits the database delete before reloading', async () => {
    const order: string[] = [];
    const store = new Map([
      ['ap.a', '1'],
      ['other', '2'],
    ]);
    const storage = {
      get length() {
        return store.size;
      },
      key: (i: number) => [...store.keys()][i] ?? null,
      removeItem: (k: string) => void store.delete(k),
    };
    const fails = await wipeAll(
      { databases: ['db'], localKeyPrefixes: ['ap.'] },
      () => order.push('reload'),
      {
        storage,
        deleteDb: async () => {
          await new Promise((r) => setTimeout(r, 5));
          order.push('deleted');
        },
      },
    );
    expect(order).toEqual(['deleted', 'reload']);
    expect([...store.keys()]).toEqual(['other']);
    expect(fails).toEqual([]);
  });
  it('reports a failing delete but still reloads', async () => {
    const reload = vi.fn();
    const fails = await wipeAll({ databases: ['db'], localKeyPrefixes: [] }, reload, {
      deleteDb: () => Promise.reject(new Error('x')),
    });
    expect(fails).toEqual(['db']);
    expect(reload).toHaveBeenCalled();
  });
});
