import { Copy, Scissors } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  createHistory,
  diffLines,
  filterEntries,
  jumpTo,
  pushState,
  redo,
  timeline,
  undo,
} from './history';
import { clampToViewport, menuFromRegistry, parseQuery } from './logic';
import { createRegistry } from './registry';
import {
  comboParts,
  createShortcutMap,
  eventToCombo,
  findConflicts,
  normalizeCombo,
} from './shortcuts';

const mem = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
};

const reg = () => {
  const r = createRegistry();
  r.register(
    {
      id: 'copy',
      label: { fr: 'Copier', en: 'Copy' },
      icon: Copy,
      shortcut: 'Ctrl+C',
      scope: 'editor',
      run: vi.fn(),
    },
    {
      id: 'cut',
      label: { fr: 'Couper', en: 'Cut' },
      icon: Scissors,
      shortcut: 'mod+x',
      scope: 'editor',
      run: vi.fn(),
    },
    {
      id: 'hidden',
      label: { fr: 'X', en: 'X' },
      icon: Copy,
      scope: 'editor',
      when: () => false,
      run: vi.fn(),
    },
  );
  return r;
};

describe('registry', () => {
  it('filters by when() and runs only available commands', () => {
    const r = reg();
    expect(r.list().map((c) => c.id)).toEqual(['copy', 'cut']);
    expect(r.run('hidden')).toBe(false);
    expect(r.run('copy')).toBe(true);
  });
  it('unregisters', () => {
    const r = createRegistry();
    const off = r.register({
      id: 'a',
      label: { fr: 'a', en: 'a' },
      icon: Copy,
      scope: 's',
      run: () => {},
    });
    off();
    expect(r.get('a')).toBeUndefined();
  });
});

describe('menu', () => {
  it('builds items, skips hidden, keeps separators between visible items', () => {
    const items = menuFromRegistry(reg(), ['copy', 'hidden', '-', 'cut', '-', 'nope'], 'fr');
    expect(items.map((i) => i.label)).toEqual(['Copier', 'Couper']);
    expect(items[1]?.separatorBefore).toBe(true);
  });
  it('clamps to the viewport, flipping first', () => {
    expect(clampToViewport(10, 10, 100, 100, 500, 500)).toEqual({ x: 10, y: 10 });
    expect(clampToViewport(450, 450, 100, 100, 500, 500)).toEqual({ x: 350, y: 350 });
    expect(clampToViewport(50, 450, 100, 600, 500, 500)).toEqual({ x: 50, y: 8 });
  });
});

describe('palette query', () => {
  const modes = [{ id: 'cmd', prefix: '>', label: 'Commands', icon: Copy }];
  it('parses mode prefix', () => {
    expect(parseQuery('> save', modes)).toEqual({ mode: modes[0], query: 'save' });
    expect(parseQuery('save', modes)).toEqual({ mode: null, query: 'save' });
  });
});

describe('shortcuts', () => {
  it('normalizes combos', () => {
    expect(normalizeCombo('Ctrl+Shift+Z')).toBe('mod+shift+z');
    expect(normalizeCombo('shift+?')).toBe('?');
    expect(normalizeCombo('cmd+k')).toBe('mod+k');
  });
  it('turns events into combos, ignoring bare modifiers', () => {
    const e = { key: 'Z', ctrlKey: true, metaKey: false, altKey: false, shiftKey: true };
    expect(eventToCombo(e)).toBe('mod+shift+z');
    expect(eventToCombo({ ...e, key: 'Shift' })).toBeNull();
  });
  it('shows platform glyphs', () => {
    expect(comboParts('mod+shift+z')).toEqual(['Ctrl', 'Shift', 'Z']);
    expect(comboParts('mod+k', true)).toEqual(['⌘', 'K']);
  });
  it('detects conflicts across overlapping scopes only', () => {
    const scope = (id: string) =>
      ({ a: 'global', b: 'editor', c: 'other', d: 'other2' })[id] ?? 'x';
    expect(findConflicts({ a: 'mod+k', b: 'mod+k' }, scope)).toHaveLength(1);
    expect(findConflicts({ c: 'mod+k', d: 'mod+k' }, scope)).toHaveLength(0);
  });
  it('rebinds, refuses conflicts, swaps, persists and resets', () => {
    const r = reg();
    const store = mem();
    const m = createShortcutMap(r, store);
    expect(m.get('copy')).toBe('mod+c');
    expect(m.set('copy', 'mod+x')).toEqual({ ok: false, conflict: 'cut' });
    expect(m.set('copy', 'mod+x', { swap: true }).ok).toBe(true);
    expect(m.get('cut')).toBeUndefined();
    expect(createShortcutMap(r, store).get('copy')).toBe('mod+x');
    m.reset();
    expect(m.get('copy')).toBe('mod+c');
    expect(m.get('cut')).toBe('mod+x');
  });
});

describe('history', () => {
  it('undoes, redoes and clears redo on a new push', () => {
    let h = createHistory(0);
    h = pushState(h, 1, 'one');
    h = pushState(h, 2, 'two');
    h = undo(h);
    expect(h.present.state).toBe(1);
    expect(redo(h).present.state).toBe(2);
    h = pushState(h, 9, 'nine');
    expect(h.future).toHaveLength(0);
    expect(undo(undo(undo(h))).present.state).toBe(0);
  });
  it('ignores identical states and caps the past', () => {
    let h = createHistory(0);
    expect(pushState(h, 0, 'same')).toBe(h);
    for (let i = 1; i <= 150; i++) h = pushState(h, i, `s${i}`, 100);
    expect(h.past).toHaveLength(100);
    expect(h.past[0]?.state).toBe(50);
  });
  it('jumps anywhere in the timeline', () => {
    let h = createHistory('a');
    h = pushState(h, 'b', 'b');
    h = pushState(h, 'c', 'c');
    const j = jumpTo(h, 0);
    expect(j.present.state).toBe('a');
    expect(j.future).toHaveLength(2);
    expect(timeline(j).map((e) => e.state)).toEqual(['a', 'b', 'c']);
  });
  it('filters history steps by label text and time range', () => {
    const entries = [
      { id: 0, label: 'Start', state: 0, at: 1000 },
      { id: 1, label: 'Add roof', state: 1, at: 2000 },
      { id: 2, label: 'Move ROOF door', state: 2, at: 3000 },
    ];
    expect(filterEntries(entries, { text: 'roof' }).map((e) => e.id)).toEqual([1, 2]);
    expect(filterEntries(entries, { from: 1500, to: 2500 }).map((e) => e.id)).toEqual([1]);
    expect(filterEntries(entries, { text: '  ', from: 2500 }).map((e) => e.id)).toEqual([2]);
    expect(filterEntries(entries, {}).length).toBe(3);
  });

  it('diffs lines', () => {
    const d = diffLines('a\nb\nc', 'a\nx\nc');
    expect(d.map((o) => o.kind)).toEqual(['same', 'del', 'add', 'same']);
  });
});
