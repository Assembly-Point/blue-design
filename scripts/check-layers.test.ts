import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script
import { findViolations, LAYERS } from './check-layers.mjs';

describe('package layers', () => {
  it('has no upward or sideways import in the real packages', () => {
    expect(findViolations('packages')).toEqual([]);
  });
  it('puts tokens at the bottom and shell above its dependencies', () => {
    expect(LAYERS.tokens).toBe(0);
    for (const dep of ['ui', 'commands', 'adaptive', 'system-client', 'tokens'])
      expect(LAYERS.shell).toBeGreaterThan(LAYERS[dep]);
  });
});
