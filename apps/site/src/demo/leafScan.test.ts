import { describe, expect, it } from 'vitest';
import { PESTS } from '../farm/domain';
import { ADVICE, diagnose } from './leafScan';

describe('diagnose', () => {
  it('finds every pest of the farm, then a healthy leaf, then starts again', () => {
    const found = Array.from({ length: PESTS.length + 1 }, (_, i) => diagnose(i + 1).pestId);
    expect(found).toEqual([...PESTS.map((p) => p.id), null]);
    expect(diagnose(PESTS.length + 2).pestId).toBe(PESTS[0]?.id);
  });

  it('gives the same result for the same scan, so a page never changes between visits', () => {
    expect(diagnose(3)).toEqual(diagnose(3));
  });

  it('never claims certainty: confidence stays between 71 and 96 percent', () => {
    for (let n = 1; n <= 200; n++) {
      const { confidence } = diagnose(n);
      expect(confidence).toBeGreaterThanOrEqual(71);
      expect(confidence).toBeLessThanOrEqual(96);
    }
  });

  it('carries the severity of the pest, and none for a healthy leaf', () => {
    expect(diagnose(1).severity).toBe(PESTS[0]?.severity);
    expect(diagnose(PESTS.length + 1).severity).toBe('none');
  });

  it('has advice for every pest and for a healthy leaf', () => {
    for (const id of [...PESTS.map((p) => p.id), 'healthy'] as const) {
      expect(ADVICE[id].fr.length).toBeGreaterThan(10);
      expect(ADVICE[id].en.length).toBeGreaterThan(10);
    }
  });
});
