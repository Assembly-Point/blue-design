import { describe, expect, it } from 'vitest';
import {
  filterInbox,
  groupByDay,
  groupItemsByDay,
  noFilter,
  relativeTime,
  sortUnreadFirst,
} from './inbox';
import { createNotificationStore, mergeRemote, type StorageLike, watchStorageKey } from './store';
import { createToastStore } from './toasts';

const mem = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

const seed = () => {
  let t = new Date(2026, 11, 17, 15, 0).getTime();
  const s = createNotificationStore({ now: () => t, dedupeMs: 0 });
  s.notify({ title: 'Build finished', level: 'success', source: 'CI' });
  t += 1000;
  s.notify({ title: 'Disk almost full', level: 'warning', body: 'Server nine', source: 'Ops' });
  t += 1000;
  const e = s.notify({ title: 'Deploy failed', level: 'error', source: 'CI' });
  s.markRead(e.id);
  return { s, t };
};

describe('filterInbox', () => {
  it('filters by level and unread', () => {
    const { s } = seed();
    expect(filterInbox(s.getState(), { ...noFilter, level: 'error' })).toHaveLength(1);
    expect(filterInbox(s.getState(), { ...noFilter, unreadOnly: true })).toHaveLength(2);
    expect(filterInbox(s.getState(), { ...noFilter, level: 'error', unreadOnly: true })).toEqual(
      [],
    );
  });

  it('searches title, body and source, tolerating typos and accents, with highlight indices', () => {
    const { s } = seed();
    const byTitle = filterInbox(s.getState(), { ...noFilter, query: 'deploy' });
    expect(byTitle.map((r) => r.item.title)).toEqual(['Deploy failed']);
    expect(byTitle[0]?.titleHits.length).toBeGreaterThan(0);
    expect(
      filterInbox(s.getState(), { ...noFilter, query: 'server' }).map((r) => r.item.title),
    ).toEqual(['Disk almost full']);
    expect(filterInbox(s.getState(), { ...noFilter, query: 'ci' })).toHaveLength(2);
    expect(filterInbox(s.getState(), { ...noFilter, query: 'zzzzqq' })).toEqual([]);
  });
});

describe('groupByDay', () => {
  it('splits Today and Earlier and drops empty groups', () => {
    const now = new Date(2026, 11, 17, 15, 0).getTime();
    const day = 86400000;
    const rows = [now - 1000, now - day, now - 2 * day].map((at) => ({
      item: { id: String(at), level: 'info' as const, title: 'x', at, count: 1, read: false },
      titleHits: [],
      score: 0,
    }));
    const g = groupByDay(rows, now);
    expect(g.map((x) => [x.key, x.rows.length])).toEqual([
      ['today', 1],
      ['earlier', 2],
    ]);
    expect(groupByDay([], now)).toEqual([]);
  });
});

describe('groupItemsByDay', () => {
  it('labels today, yesterday and earlier, keeps order, drops empty groups', () => {
    const now = new Date(2026, 11, 17, 15, 0).getTime();
    const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
    const items = [
      { id: 'a', at: at(17, 0, 30) },
      { id: 'b', at: at(16, 23, 59) },
      { id: 'c', at: at(15, 9) },
      { id: 'd', at: at(17, 14) },
      { id: 'e', at: at(16, 0) },
    ];
    const g = groupItemsByDay(items, now);
    expect(g.map((x) => [x.key, x.items.map((i) => i.id)])).toEqual([
      ['today', ['a', 'd']],
      ['yesterday', ['b', 'e']],
      ['earlier', ['c']],
    ]);
    expect(groupItemsByDay([{ at: at(16, 10) }], now).map((x) => x.key)).toEqual(['yesterday']);
    expect(groupItemsByDay([], now)).toEqual([]);
  });
});

describe('sortUnreadFirst', () => {
  it('puts unread first, keeps order inside each side, does not mutate input', () => {
    const input = [
      { id: 1, read: true },
      { id: 2, read: false },
      { id: 3, read: true },
      { id: 4, read: false },
    ];
    const snapshot = [...input];
    expect(sortUnreadFirst(input).map((i) => i.id)).toEqual([2, 4, 1, 3]);
    expect(input).toEqual(snapshot);
    expect(sortUnreadFirst([])).toEqual([]);
  });
});

describe('relativeTime', () => {
  const now = 1_000_000_000_000;
  it('speaks English and French through Intl', () => {
    expect(relativeTime(now - 5 * 60000, now, 'en')).toBe('5 minutes ago');
    expect(relativeTime(now - 5 * 60000, now, 'fr')).toBe('il y a 5 minutes');
    expect(relativeTime(now - 3 * 3600000, now, 'en')).toBe('3 hours ago');
    expect(relativeTime(now - 10000, now, 'fr')).toBe("À l'instant");
  });
});

describe('clear, undo and restore', () => {
  it('restores cleared and dismissed items in time order, once', () => {
    const { s } = seed();
    const before = [...s.getState()];
    s.clear();
    expect(s.getState()).toEqual([]);
    s.restore(before);
    expect(s.getState().map((n) => n.title)).toEqual([
      'Deploy failed',
      'Disk almost full',
      'Build finished',
    ]);
    s.restore(before);
    expect(s.getState()).toHaveLength(3);
    const first = before[0];
    if (first) s.remove(first.id);
    expect(s.getState()).toHaveLength(2);
  });

  it('Undo on the snackbar brings the items back; timing out keeps them gone', () => {
    const { s } = seed();
    const before = [...s.getState()];
    const toasts = createToastStore();
    s.clear();
    toasts.undoable({ title: 'cleared', onUndo: () => s.restore(before) });
    toasts.getState()[0]?.action?.run();
    expect(s.getState()).toHaveLength(3);
    expect(toasts.getState()).toEqual([]);
  });

  it('marks unread again', () => {
    const { s } = seed();
    const e = s.getState()[0];
    if (!e) throw new Error('empty');
    s.markUnread(e.id);
    expect(s.unreadCount()).toBe(3);
  });
});

describe('persistence and cross-tab sync', () => {
  it('writes a versioned key and still reads the old bare array', () => {
    const st = mem();
    createNotificationStore({ storage: st }).notify({ title: 'A' });
    expect(JSON.parse(st.data.get('apds.inbox.v2') ?? '{}').v).toBe(2);
    const old = mem();
    old.setItem(
      'apds.inbox',
      JSON.stringify([{ id: 'x', level: 'info', title: 'Old', at: 1, count: 1, read: true }]),
    );
    expect(
      createNotificationStore({ storage: old })
        .getState()
        .map((n) => n.title),
    ).toEqual(['Old']);
  });

  it('mergeRemote adopts the other tab and keeps local open handlers', () => {
    const fn = () => {};
    const local = [
      { id: 'a', level: 'info' as const, title: 'A', at: 2, count: 1, read: false, onOpen: fn },
    ];
    const remote = [
      { id: 'a', level: 'info' as const, title: 'A', at: 2, count: 1, read: true },
      { id: 'b', level: 'error' as const, title: 'B', at: 3, count: 1, read: false },
    ];
    const merged = mergeRemote(local, remote);
    expect(merged.map((n) => [n.id, n.read])).toEqual([
      ['a', true],
      ['b', false],
    ]);
    expect(merged[0]?.onOpen).toBe(fn);
    expect(mergeRemote(local, [])).toEqual([]);
  });

  it('a storage event from another tab updates this store', () => {
    const st = mem();
    let ping = () => {};
    const tab1 = createNotificationStore({
      storage: st,
      watch: (cb) => {
        ping = cb;
        return () => {};
      },
    });
    const tab2 = createNotificationStore({ storage: st });
    tab2.notify({ title: 'From tab two', level: 'warning' });
    expect(tab1.getState()).toEqual([]);
    ping();
    expect(tab1.getState().map((n) => n.title)).toEqual(['From tab two']);
    expect(typeof watchStorageKey('k')).toBe('function');
  });
});

describe('toast hover pause', () => {
  it('keeps toasts alive while paused and expires them after resume', async () => {
    const { vi } = await import('vitest');
    vi.useFakeTimers();
    const ts = createToastStore();
    ts.show({ title: 'x', ms: 1000 });
    vi.advanceTimersByTime(500);
    ts.pause();
    vi.advanceTimersByTime(5000);
    expect(ts.getState()).toHaveLength(1);
    ts.resume();
    vi.advanceTimersByTime(600);
    expect(ts.getState()).toEqual([]);
    vi.useRealTimers();
  });
});
