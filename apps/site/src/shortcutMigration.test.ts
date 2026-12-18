import { memoryAdapter, setDefaultAdapter } from '@blue-design/core/storage';
import { afterEach, describe, expect, it } from 'vitest';
import {
  getShortcut,
  migrateLegacyShortcuts,
  setShortcut,
  setShortcutProfile,
} from './shortcutStore';

afterEach(() => setDefaultAdapter(undefined));

describe('shortcut storage migration', () => {
  it('moves the old apds:shortcuts map into the default profile key, once', () => {
    const store = memoryAdapter({ 'apds:shortcuts': JSON.stringify({ palette: 'Ctrl+J' }) });
    setDefaultAdapter(store);
    migrateLegacyShortcuts();
    expect(getShortcut('palette')).toBe('Ctrl+J');
    expect(store.getItem('apds:shortcuts')).toBeNull();
    expect(JSON.parse(store.getItem('apds:shortcuts:default') ?? '{}').bindings).toEqual({
      palette: 'Ctrl+J',
    });

    // A second run finds no legacy key and changes nothing.
    setShortcut('palette', 'Ctrl+L');
    migrateLegacyShortcuts();
    expect(getShortcut('palette')).toBe('Ctrl+L');
  });

  it('keeps an existing per-profile value and only drops the legacy key', () => {
    const current = JSON.stringify({ updatedAt: 9, bindings: { palette: 'Ctrl+B' } });
    const store = memoryAdapter({
      'apds:shortcuts': JSON.stringify({ palette: 'Ctrl+J' }),
      'apds:shortcuts:default': current,
    });
    setDefaultAdapter(store);
    migrateLegacyShortcuts();
    expect(store.getItem('apds:shortcuts:default')).toBe(current);
    expect(store.getItem('apds:shortcuts')).toBeNull();
  });

  it('drops an unreadable legacy value without throwing', () => {
    const store = memoryAdapter({ 'apds:shortcuts': '{not json' });
    setDefaultAdapter(store);
    expect(() => migrateLegacyShortcuts()).not.toThrow();
    expect(store.getItem('apds:shortcuts')).toBeNull();
  });
});

describe('profile switch', () => {
  it('switching the profile name switches the bindings, and switching back restores them', () => {
    setDefaultAdapter(memoryAdapter());
    setShortcutProfile('ana');
    setShortcut('palette', 'Ctrl+J');
    setShortcutProfile('bob');
    expect(getShortcut('palette')).toBe('Ctrl+K');
    setShortcutProfile('ana');
    expect(getShortcut('palette')).toBe('Ctrl+J');
  });
});
