import { parityIssues, translate } from '@blue-design/i18n';
import { describe, expect, it } from 'vitest';
import { siteMessages } from './i18n';
import { NAV, navLabel } from './nav';

describe('site navigation labels', () => {
  it('keeps the French and English site catalogs in step', () => {
    expect(parityIssues(siteMessages)).toEqual([]);
  });

  it('gives every page a translated label in each language', () => {
    const fr = NAV.map((n) => navLabel((k) => translate(siteMessages, 'fr', k as never), n));
    const en = NAV.map((n) => navLabel((k) => translate(siteMessages, 'en', k as never), n));
    expect(fr).toContain('Éléments');
    expect(en).toContain('Elements');
    expect(fr.every((label) => label.length > 0)).toBe(true);
    expect(en.every((label) => label.length > 0)).toBe(true);
  });
});
