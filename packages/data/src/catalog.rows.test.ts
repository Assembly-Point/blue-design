import { translate } from '@blue-design/i18n/core';
import { describe, expect, it } from 'vitest';
import { dataMessages } from './catalog';

const rowsLabel = (locale: 'fr' | 'en', count: number) =>
  translate(dataMessages, locale, 'Data.Table.Rows.Count', { count });

describe('table row count', () => {
  it('reads the plural form in French', () => {
    expect(rowsLabel('fr', 0)).toBe('Aucune ligne');
    expect(rowsLabel('fr', 1)).toBe('1 ligne');
    expect(rowsLabel('fr', 6)).toBe('6 lignes');
  });

  it('reads the plural form in English', () => {
    expect(rowsLabel('en', 0)).toBe('No rows');
    expect(rowsLabel('en', 1)).toBe('1 row');
    expect(rowsLabel('en', 6)).toBe('6 rows');
  });
});
