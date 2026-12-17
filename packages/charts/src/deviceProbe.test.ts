import { describe, expect, it } from 'vitest';
import { probeInputFrom } from './deviceProbe';
import { DEFAULT_PREFS, probeTier, resolveQuality } from './quality';

describe('device probe', () => {
  it('a weak phone lands on low, a discrete-GPU desktop on high', () => {
    const phone = probeTier(probeInputFrom({ deviceMemory: 2, hardwareConcurrency: 8 }));
    expect(phone.tier).toBe('low');
    const desktop = probeTier(
      probeInputFrom(
        { deviceMemory: 16, hardwareConcurrency: 12 },
        { renderer: 'NVIDIA GeForce RTX 4070' },
      ),
    );
    expect(desktop.tier).toBe('high');
  });

  it('a manual preset or a manual override beats the device pick', () => {
    const probed = probeTier(probeInputFrom({ deviceMemory: 2 }));
    expect(resolveQuality(DEFAULT_PREFS, probed).tier).toBe('low');
    const manual = resolveQuality({ ...DEFAULT_PREFS, preset: 'high' }, probed);
    expect(manual.tier).toBe('high');
    const withOverride = resolveQuality(
      { ...DEFAULT_PREFS, overrides: { ...DEFAULT_PREFS.overrides, fpsCap: 120 } },
      probed,
    );
    expect(withOverride.settings.fpsCap).toBe(120);
    expect(withOverride.tier).toBe('low');
  });

  it('missing signals fall back to medium instead of failing', () => {
    expect(probeTier(probeInputFrom({})).tier).toBe('medium');
  });
});
