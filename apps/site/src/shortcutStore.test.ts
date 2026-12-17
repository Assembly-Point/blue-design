import { describe, expect, it } from 'vitest';
import { getShortcut, resetShortcut, setShortcut, undoShortcutReset } from './shortcutStore';

describe('shortcut reset undo', () => {
  it('restores a custom binding after reset', () => {
    setShortcut('palette', 'Ctrl+J');
    resetShortcut('palette');
    expect(getShortcut('palette')).toBe('Ctrl+K');
    undoShortcutReset();
    expect(getShortcut('palette')).toBe('Ctrl+J');
  });

  it('does nothing when there is nothing to undo', () => {
    resetShortcut();
    undoShortcutReset();
    undoShortcutReset();
    expect(getShortcut('palette')).toBe('Ctrl+J');
  });
});
