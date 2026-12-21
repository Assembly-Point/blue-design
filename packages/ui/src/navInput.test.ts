import { describe, expect, it } from 'vitest';
import { createPadRepeater, keyToNavAction, type PadState, padToNavActions } from './navInput';

const pad = (pressed: number[] = [], axes: number[] = [0, 0]): PadState => ({
  buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) })),
  axes,
});

describe('keyToNavAction', () => {
  it('maps arrows, enter, space, escape, backspace and paging', () => {
    expect(keyToNavAction('ArrowUp')).toBe('up');
    expect(keyToNavAction('ArrowDown')).toBe('down');
    expect(keyToNavAction('ArrowLeft')).toBe('left');
    expect(keyToNavAction('ArrowRight')).toBe('right');
    expect(keyToNavAction('Enter')).toBe('select');
    expect(keyToNavAction(' ')).toBe('select');
    expect(keyToNavAction('Escape')).toBe('back');
    expect(keyToNavAction('Backspace')).toBe('back');
    expect(keyToNavAction('PageUp')).toBe('prev');
    expect(keyToNavAction('PageDown')).toBe('next');
  });

  it('leaves letters alone unless WASD is turned on', () => {
    expect(keyToNavAction('w')).toBeNull();
    expect(keyToNavAction('w', { wasd: true })).toBe('up');
    expect(keyToNavAction('S', { wasd: true })).toBe('down');
    expect(keyToNavAction('q', { wasd: true })).toBeNull();
  });

  it('ignores keys that are not navigation', () => {
    expect(keyToNavAction('Tab')).toBeNull();
    expect(keyToNavAction('x')).toBeNull();
  });
});

describe('padToNavActions', () => {
  it('reads the D-pad', () => {
    expect(padToNavActions(pad([12]))).toEqual(['up']);
    expect(padToNavActions(pad([13]))).toEqual(['down']);
    expect(padToNavActions(pad([14]))).toEqual(['left']);
    expect(padToNavActions(pad([15]))).toEqual(['right']);
  });

  it('reads the left stick past the threshold only', () => {
    expect(padToNavActions(pad([], [0.5, -0.5]))).toEqual([]);
    expect(padToNavActions(pad([], [0, -0.9]))).toEqual(['up']);
    expect(padToNavActions(pad([], [0.9, 0.9]))).toEqual(['down', 'right']);
    expect(padToNavActions(pad([], [-0.9, 0]))).toEqual(['left']);
  });

  it('reads A and Start as select, B as back, bumpers as previous and next', () => {
    expect(padToNavActions(pad([0]))).toEqual(['select']);
    expect(padToNavActions(pad([9]))).toEqual(['select']);
    expect(padToNavActions(pad([1]))).toEqual(['back']);
    expect(padToNavActions(pad([4, 5]))).toEqual(['prev', 'next']);
  });

  it('copes with a pad that reports fewer buttons or axes', () => {
    expect(padToNavActions({ buttons: [], axes: [] })).toEqual([]);
  });
});

describe('createPadRepeater', () => {
  it('fires a new press at once, waits, then repeats', () => {
    const repeater = createPadRepeater({ firstDelay: 400, repeat: 100 });
    expect(repeater.step(['down'], 0)).toEqual(['down']);
    expect(repeater.step(['down'], 399)).toEqual([]);
    expect(repeater.step(['down'], 400)).toEqual(['down']);
    expect(repeater.step(['down'], 499)).toEqual([]);
    expect(repeater.step(['down'], 500)).toEqual(['down']);
  });

  it('never repeats select or back while held', () => {
    const repeater = createPadRepeater({ firstDelay: 100, repeat: 50 });
    expect(repeater.step(['select', 'back'], 0)).toEqual(['select', 'back']);
    expect(repeater.step(['select', 'back'], 5000)).toEqual([]);
  });

  it('fires again after a release', () => {
    const repeater = createPadRepeater();
    expect(repeater.step(['left'], 0)).toEqual(['left']);
    expect(repeater.step([], 50)).toEqual([]);
    expect(repeater.step(['left'], 100)).toEqual(['left']);
  });

  it('forgets everything on reset', () => {
    const repeater = createPadRepeater();
    repeater.step(['up'], 0);
    repeater.reset();
    expect(repeater.step(['up'], 10)).toEqual(['up']);
  });
});
