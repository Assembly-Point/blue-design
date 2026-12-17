import { describe, expect, it } from 'vitest';
import { BACKDROP_DEFAULTS, backdropVars } from './backdrop';

describe('backdropVars', () => {
  it('turns the settings into CSS variable values', () => {
    expect(backdropVars(8, 60)).toEqual({
      '--ap-backdrop-blur': '8px',
      '--ap-backdrop-dim': '0.6',
    });
  });

  it('clamps out-of-range and invalid values', () => {
    expect(backdropVars(500, 500)).toEqual({
      '--ap-backdrop-blur': '24px',
      '--ap-backdrop-dim': '0.9',
    });
    expect(backdropVars(-3, Number.NaN)).toEqual({
      '--ap-backdrop-blur': '0px',
      '--ap-backdrop-dim': '0',
    });
  });

  it('has defaults inside the limits', () => {
    expect(backdropVars(BACKDROP_DEFAULTS.blur, BACKDROP_DEFAULTS.dim)['--ap-backdrop-dim']).toBe(
      '0.5',
    );
  });
});
