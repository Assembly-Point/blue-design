import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackSearch } from './searchTracking';

describe('trackSearch', () => {
  afterEach(() => {
    window.apTrack = undefined;
  });

  it('hands the text to the shared analytics script', () => {
    const search = vi.fn();
    window.apTrack = { search };
    trackSearch('hexagon');
    expect(search).toHaveBeenCalledWith('hexagon');
  });

  it('does nothing, and does not throw, when the script is missing or blocked', () => {
    window.apTrack = undefined;
    expect(() => trackSearch('hexagon')).not.toThrow();
  });
});
