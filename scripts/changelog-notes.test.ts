import { describe, expect, it } from 'vitest';
import { latestChangelogNotes } from './changelog-notes.mjs';

const changelog = `# Changelog

- Form fields have a clearer edge.
  fr: Les champs ont un contour plus net.
- Menus: the keyboard now moves
  into a dropdown menu.
  fr: Menus : le clavier entre dans un menu.

## 2026-12-18
- 2026-12-18 05:54Z · Charts: running periods are dotted.
  fr: Graphiques : les périodes en cours sont pointillées.
- Only English here.
`;

describe('latestChangelogNotes', () => {
  it('returns the newest entries in both languages, in order', () => {
    const notes = latestChangelogNotes(changelog, 3);
    expect(notes.en).toEqual([
      'Form fields have a clearer edge.',
      'Menus: the keyboard now moves into a dropdown menu.',
      'Charts: running periods are dotted.',
    ]);
    expect(notes.fr).toEqual([
      'Les champs ont un contour plus net.',
      'Menus : le clavier entre dans un menu.',
      'Graphiques : les périodes en cours sont pointillées.',
    ]);
  });

  it('reuses the English text when an entry has no French line', () => {
    const notes = latestChangelogNotes(changelog, 10);
    expect(notes.en).toHaveLength(4);
    expect(notes.fr[3]).toBe('Only English here.');
  });

  it('returns empty lists for an empty file', () => {
    expect(latestChangelogNotes('', 4)).toEqual({ en: [], fr: [] });
  });
});
