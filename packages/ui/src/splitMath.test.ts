import { describe, expect, it } from 'vitest';
import { clampSize, splitKey, stepSize } from './splitMath';

describe('splitMath', () => {
  it('clamps sizes into the allowed range', () => {
    expect(clampSize(5, 20, 80)).toBe(20);
    expect(clampSize(95, 20, 80)).toBe(80);
    expect(clampSize(50, 20, 80)).toBe(50);
  });

  it('versions the storage key per split id', () => {
    expect(splitKey('urls')).toBe('apds.split.v1.urls');
  });

  it('steps by 2 points, or 10 with Shift, and stays inside the limits', () => {
    expect(stepSize(50, 'ArrowLeft', false, 20, 80)).toBe(48);
    expect(stepSize(50, 'ArrowRight', true, 20, 80)).toBe(60);
    expect(stepSize(79, 'ArrowRight', true, 20, 80)).toBe(80);
    expect(stepSize(21, 'ArrowLeft', true, 20, 80)).toBe(20);
  });

  it('jumps to the limits on Home and End and ignores other keys', () => {
    expect(stepSize(50, 'Home', false, 20, 80)).toBe(20);
    expect(stepSize(50, 'End', false, 20, 80)).toBe(80);
    expect(stepSize(50, 'Enter', false, 20, 80)).toBeNull();
  });
});
