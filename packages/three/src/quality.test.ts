import { describe, expect, it } from 'vitest';
import { chooseQuality, downgrade, QUALITY_PRESETS, resolveQuality, TIERS } from './quality';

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
  it('orders detail, shadow maps, textures and anisotropy up the tiers', () => {
    const keys = ['detail', 'shadowMapSize', 'textureSize', 'anisotropy'] as const;
    for (const k of keys)
      for (let i = 1; i < TIERS.length; i++) {
        const lo = QUALITY_PRESETS[TIERS[i - 1] as 'low'][k];
        const hi = QUALITY_PRESETS[TIERS[i] as 'low'][k];
        expect(hi).toBeGreaterThanOrEqual(lo);
      }
  });
  it('tier table: what each tier turns on', () => {
    const t = (n: 'low' | 'medium' | 'high' | 'ultra') => QUALITY_PRESETS[n];
    expect([t('low').shadows, t('low').ao, t('low').aa]).toEqual([false, false, 'none']);
    expect([t('medium').shadows, t('medium').ao, t('medium').aa]).toEqual([true, false, 'msaa']);
    expect([t('high').ao, t('high').aa, t('high').bloom]).toEqual([true, 'smaa', false]);
    expect([t('ultra').aoSamples, t('ultra').shadowMapSize, t('ultra').bloom]).toEqual([
      16,
      4096,
      true,
    ]);
  });
  it('MSAA is a context attribute only for the msaa mode', () => {
    for (const q of Object.values(QUALITY_PRESETS)) expect(q.antialias).toBe(q.aa === 'msaa');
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
    expect(downgrade('ultra')).toBe('high');
    expect(downgrade('high')).toBe('medium');
    expect(downgrade('medium')).toBe('low');
    expect(downgrade('low')).toBe('low');
  });
});
