import { describe, expect, it } from 'vitest';
import { foldFrames } from './stats';

describe('foldFrames', () => {
  it('is zero with no frames', () => {
    expect(foldFrames([])).toEqual({ fps: 0, ms: 0 });
  });
  it('derives fps and ms from deltas', () => {
    expect(foldFrames([0.0166667, 0.0166667])).toEqual({ fps: 60, ms: 16.7 });
  });
});
