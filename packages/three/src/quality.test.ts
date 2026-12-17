import { describe, expect, it } from 'vitest';
import { chooseQuality, downgrade, QUALITY_PRESETS, resolveQuality } from './quality';

describe('chooseQuality', () => {
  it('keeps mobile and save-data on low', () => {
    expect(chooseQuality({ mobile: true, renderer: 'NVIDIA GeForce RTX 4090' }).tier).toBe('low');
    expect(chooseQuality({ saveData: true }).tier).toBe('low');
  });
  it('puts weak integrated GPUs on low', () => {
    expect(chooseQuality({ renderer: 'ANGLE (Intel, Intel(R) UHD Graphics 620)' }).tier).toBe(
      'low',
    );
    expect(chooseQuality({ renderer: 'SwiftShader' }).tier).toBe('low');
  });
  it('puts discrete GPUs and big hosts on high', () => {
    expect(chooseQuality({ renderer: 'NVIDIA GeForce RTX 3060' }).tier).toBe('high');
    expect(chooseQuality({ hardwareConcurrency: 12 }).tier).toBe('high');
  });
  it('defaults to medium', () => {
    const q = chooseQuality({ hardwareConcurrency: 4, deviceMemory: 4 });
    expect(q.tier).toBe('medium');
    expect(q.dpr).toEqual([1, 1.5]);
  });
  it('orders detail low < medium < high', () => {
    expect(QUALITY_PRESETS.low.detail).toBeLessThan(QUALITY_PRESETS.medium.detail);
    expect(QUALITY_PRESETS.medium.detail).toBeLessThan(QUALITY_PRESETS.high.detail);
  });
});

describe('resolveQuality / downgrade', () => {
  it('a fixed setting skips the probe', () => {
    const probe = () => {
      throw new Error('probe must not run');
    };
    expect(resolveQuality('high', probe).tier).toBe('high');
  });
  it('auto runs the probe', () => {
    expect(resolveQuality('auto', () => ({ mobile: true })).tier).toBe('low');
  });
  it('steps down and stops at low', () => {
    expect(downgrade('high')).toBe('medium');
    expect(downgrade('medium')).toBe('low');
    expect(downgrade('low')).toBe('low');
  });
});
