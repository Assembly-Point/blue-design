import { describe, expect, it } from 'vitest';
import { calm, createNotificationStore, type StorageLike } from './store';

const mem = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

describe('notification store', () => {
  it('counts unread and clears on markAllRead', () => {
    const s = createNotificationStore();
    s.notify({ title: 'One' });
    s.notify({ title: 'Two', level: 'error' });
    expect(s.unreadCount()).toBe(2);
    s.markAllRead();
    expect(s.unreadCount()).toBe(0);
  });

  it('folds duplicates inside the window and re-marks unread', () => {
    let t = 1000;
    const s = createNotificationStore({ now: () => t });
    const a = s.notify({ title: 'Saved' });
    s.markRead(a.id);
    t += 1000;
    s.notify({ title: 'Saved' });
    expect(s.getState()).toHaveLength(1);
    expect(s.getState()[0]).toMatchObject({ count: 2, read: false });
    t += 60000;
    s.notify({ title: 'Saved' });
    expect(s.getState()).toHaveLength(2);
  });

  it('keeps different levels apart and honours explicit keys', () => {
    const s = createNotificationStore();
    s.notify({ title: 'Sync', level: 'info' });
    s.notify({ title: 'Sync', level: 'error' });
    expect(s.getState()).toHaveLength(2);
    s.notify({ title: 'a', key: 'k' });
    s.notify({ title: 'b', key: 'k' });
    expect(s.getState()).toHaveLength(3);
  });

  it('persists and restores the inbox, ignoring bad data', () => {
    const st = mem();
    const a = createNotificationStore({ storage: st });
    a.notify({ title: 'Kept' });
    const b = createNotificationStore({ storage: st });
    expect(b.getState().map((n) => n.title)).toEqual(['Kept']);
    st.setItem('apds.inbox.v2', '{oops');
    expect(createNotificationStore({ storage: st }).getState()).toEqual([]);
  });

  it('caps the inbox and notifies subscribers', () => {
    const s = createNotificationStore({ limit: 2, dedupeMs: 0 });
    let calls = 0;
    const off = s.subscribe(() => calls++);
    for (const t of ['a', 'b', 'c']) s.notify({ title: t, key: t });
    expect(s.getState().map((n) => n.title)).toEqual(['c', 'b']);
    off();
    s.clear();
    expect(calls).toBe(3);
  });

  it('clearRead removes only read entries and returns them for Undo', () => {
    const s = createNotificationStore({ dedupeMs: 0 });
    const a = s.notify({ title: 'a', key: 'a' });
    s.notify({ title: 'b', key: 'b' });
    s.markRead(a.id);
    const gone = s.clearRead();
    expect(gone.map((n) => n.id)).toEqual([a.id]);
    expect(s.getState().map((n) => n.title)).toEqual(['b']);
    s.restore(gone);
    expect(s.getState().map((n) => n.title)).toEqual(['b', 'a']);
    expect(s.unreadCount()).toBe(1);
  });

  it('clearRead with nothing read changes nothing and returns none', () => {
    const s = createNotificationStore();
    s.notify({ title: 'a' });
    let calls = 0;
    s.subscribe(() => calls++);
    expect(s.clearRead()).toEqual([]);
    expect(calls).toBe(0);
    expect(s.getState()).toHaveLength(1);
  });

  it('a folded duplicate takes the newest body and href', () => {
    let t = 1000;
    const s = createNotificationStore({ now: () => t });
    s.notify({ title: 'Saved', body: 'old', href: '/old' });
    t += 100;
    const merged = s.notify({ title: 'Saved', body: 'new', href: '/new' });
    expect(merged).toMatchObject({ count: 2, body: 'new', href: '/new' });
    expect(s.getState()[0]).toMatchObject({ body: 'new', href: '/new' });
    t += 100;
    s.notify({ title: 'Saved' });
    expect(s.getState()[0]).toMatchObject({ count: 3, body: undefined, href: undefined });
  });

  it('caps the folded count at 999', () => {
    const s = createNotificationStore({ now: () => 0, dedupeMs: 1e9 });
    for (let i = 0; i < 1005; i++) s.notify({ title: 'Ping' });
    expect(s.getState()).toHaveLength(1);
    expect(s.getState()[0]?.count).toBe(999);
  });

  it('never shouts', () => {
    expect(calm('UPLOAD FAILED')).toBe('Upload failed');
    expect(calm('OK')).toBe('OK');
    expect(calm('Upload failed')).toBe('Upload failed');
  });
});
