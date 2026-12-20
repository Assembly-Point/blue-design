/**
 * @vitest-environment jsdom
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { setPageLanguage } from './locale';

describe('setPageLanguage', () => {
  beforeEach(() => {
    document.documentElement.lang = '';
  });

  it('keeps a regional tag of the same language', () => {
    document.documentElement.lang = 'fr-CA';
    setPageLanguage('fr');
    expect(document.documentElement.lang).toBe('fr-CA');
  });

  it('replaces another language, and fills an empty tag', () => {
    setPageLanguage('fr');
    expect(document.documentElement.lang).toBe('fr');
    setPageLanguage('en');
    expect(document.documentElement.lang).toBe('en');
  });
});
