import { describe, expect, it } from 'vitest';
import { canReload, hasUnsavedWork, registerUnsavedGuard } from './unsaved-guard';

describe('unsaved guard', () => {
  it('reloads without asking when nothing is unsaved', () => {
    const ask = (_m: string) => false;
    expect(canReload(ask, 'Sure?')).toBe(true);
  });

  it('asks and honours a refusal while a registered check reports unsaved work', () => {
    let dirty = true;
    const off = registerUnsavedGuard(() => dirty);
    expect(hasUnsavedWork()).toBe(true);
    expect(canReload(() => false, 'Sure?')).toBe(false);
    expect(canReload(() => true, 'Sure?')).toBe(true);
    dirty = false;
    expect(canReload(() => false, 'Sure?')).toBe(true);
    off();
    expect(hasUnsavedWork()).toBe(false);
  });

  it('ignores a check that throws', () => {
    const off = registerUnsavedGuard(() => {
      throw new Error('boom');
    });
    expect(hasUnsavedWork()).toBe(false);
    off();
  });
});
