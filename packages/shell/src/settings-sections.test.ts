import { describe, expect, it } from 'vitest';
import { availableSections } from './settings-nav';

describe('availableSections', () => {
  it('shows every built-in section when the app supplies nothing', () => {
    expect(availableSections([])).toEqual([
      'appearance',
      'performance',
      'language',
      'shortcuts',
      'data',
      'experimental',
      'debug',
      'about',
    ]);
  });

  it('adds the sections an app supplies, in the canonical order', () => {
    expect(availableSections(['security', 'profile', 'audio'])).toEqual([
      'appearance',
      'profile',
      'performance',
      'language',
      'audio',
      'shortcuts',
      'security',
      'data',
      'experimental',
      'debug',
      'about',
    ]);
  });

  it('never returns an unknown section id', () => {
    expect(availableSections(['nope'])).not.toContain('nope');
  });
});
