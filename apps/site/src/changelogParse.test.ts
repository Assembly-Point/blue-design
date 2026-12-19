import { describe, expect, it } from 'vitest';
import { parseChangelog } from './changelogParse';

describe('parseChangelog', () => {
  it('pairs each English line with its French line, newest first as written', () => {
    const entries = parseChangelog(
      '# Changelog\n\n- First change.\n  fr: Premier changement.\n\n- Second change.\n  fr: Deuxième changement.\n',
    );
    expect(entries).toEqual([
      { en: 'First change.', fr: 'Premier changement.', date: undefined },
      { en: 'Second change.', fr: 'Deuxième changement.', date: undefined },
    ]);
  });

  it('dates entries under a heading and falls back to English when the French line is missing', () => {
    const entries = parseChangelog(
      '## 2026-12-18\n\n- Only English.\n\n## 2026-12-17\n- Older.\n  fr: Plus ancien.\n',
    );
    expect(entries).toEqual([
      { en: 'Only English.', fr: 'Only English.', date: '2026-12-18' },
      { en: 'Older.', fr: 'Plus ancien.', date: '2026-12-17' },
    ]);
  });

  it('lists an entry once when a merge kept two copies', () => {
    const copy = '- Same.\n  fr: Pareil.\n';
    expect(parseChangelog(`## 2026-12-19\n${copy}- Other.\n${copy}`)).toEqual([
      { en: 'Same.', fr: 'Pareil.', date: '2026-12-19' },
      { en: 'Other.', fr: 'Other.', date: '2026-12-19' },
    ]);
  });

  it('ignores a French line that follows no entry', () => {
    expect(parseChangelog('  fr: orphelin\n')).toEqual([]);
  });
});
