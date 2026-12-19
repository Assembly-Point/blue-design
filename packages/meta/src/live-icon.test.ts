// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setFavicon, svgDataUrl, syncSeasonalIcon, withBadge } from './live-icon.js';
import { easterSunday, seasonOn, seasonOverride } from './seasons.js';

const mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle r="9"/></svg>';
const iconHref = () =>
  document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]')?.href ?? '';

afterEach(() => {
  document.head.innerHTML = '';
  vi.useRealTimers();
});

describe('seasons', () => {
  it('finds Easter Sunday for known years', () => {
    expect(easterSunday(2026).toDateString()).toBe(new Date(2026, 3, 5).toDateString());
    expect(easterSunday(2027).toDateString()).toBe(new Date(2027, 2, 28).toDateString());
    expect(easterSunday(2000).toDateString()).toBe(new Date(2000, 3, 23).toDateString());
  });

  it('names the holiday of a date, wrapping over New Year', () => {
    expect(seasonOn(new Date(2026, 11, 31))?.id).toBe('newyear');
    expect(seasonOn(new Date(2027, 0, 2))?.id).toBe('newyear');
    expect(seasonOn(new Date(2026, 5, 24))?.id).toBe('fetenationale');
    expect(seasonOn(new Date(2026, 3, 6))?.id).toBe('easter');
    expect(seasonOn(new Date(2026, 7, 10))).toBeNull();
  });

  it('reads the ?season= override', () => {
    expect(seasonOverride('?season=halloween')?.id).toBe('halloween');
    expect(seasonOverride('?season=none')).toBeNull();
    expect(seasonOverride('?other=1')).toBeUndefined();
  });
});

describe('live icon', () => {
  it('adds an SVG icon link when the head has none', () => {
    setFavicon(mark);
    expect(iconHref()).toBe(svgDataUrl(mark));
  });

  it('draws 9+ for big counts and leaves the icon alone for 0', () => {
    expect(withBadge(mark, 0)).toBe(mark);
    expect(withBadge(mark, 42)).toContain('>9+</text>');
    expect(withBadge(mark, 3)).toContain('>3</text>');
    expect(withBadge(mark, true)).not.toContain('<text');
  });

  it('switches look at midnight and reports the change', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 9, 14, 23, 59, 0));
    const changes: Array<string | null> = [];
    const stop = syncSeasonalIcon({
      draw: (season) => `<svg data-look="${season?.id ?? 'plain'}"/>`,
      onChange: (season) => changes.push(season?.id ?? null),
      search: () => '',
    });
    expect(decodeURIComponent(iconHref())).toContain('data-look="plain"');
    vi.advanceTimersByTime(2 * 60 * 1000);
    expect(decodeURIComponent(iconHref())).toContain('data-look="halloween"');
    expect(changes).toEqual(['halloween']);
    stop();
  });
});
