import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script
import { findPressProblems, scan } from './check-press-states.mjs';

describe('press states', () => {
  it('flags a hover background with no press state', () => {
    const src = `const a = 'px-2 hover:bg-fg/10';\nconst b = 'px-2 hover:bg-fg/10 active:bg-fg/20';`;
    expect(findPressProblems(src).map((p: { line: number }) => p.line)).toEqual([1]);
  });
  it('accepts a press under another variant and ignores hover:bg-transparent', () => {
    const src = `'hover:enabled:bg-fg/5 active:enabled:bg-fg/10'; 'disabled:hover:bg-transparent'`;
    expect(findPressProblems(src)).toEqual([]);
  });
  it('refuses hover or press that moves or resizes', () => {
    const src = `'hover:scale-105 active:bg-fg/10'; "active:-translate-y-px"`;
    expect(findPressProblems(src)).toHaveLength(2);
  });
  it('finds nothing in the real packages', () => {
    expect(scan()).toEqual([]);
  });
});
