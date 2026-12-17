import { describe, expect, it } from 'vitest';
import { buildSearch, parseUrl } from './url';

describe('url state', () => {
  it('round-trips and leaves defaults out', () => {
    expect(buildSearch(parseUrl(''))).toBe('');
    const s = parseUrl('?view=summary&mode=light&scale=115&frame=phone&undecided=1&c=Button');
    expect(s).toMatchObject({ view: 'summary', mode: 'light', scale: 115, frame: 'phone' });
    expect(parseUrl(buildSearch(s))).toEqual(s);
  });

  it('falls back on junk values', () => {
    expect(parseUrl('?view=x&scale=9&skin=nope&lang=de')).toMatchObject({
      view: 'gallery',
      scale: 100,
      skin: 'default',
      lang: 'fr',
    });
  });
});
