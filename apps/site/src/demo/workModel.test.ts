import { describe, expect, it } from 'vitest';
import { buildTree, filterThreads, type MailThread, outline } from './workModel';

describe('buildTree', () => {
  it('nests paths, folders before files, sorted by name', () => {
    const tree = buildTree(['src/b.ts', 'README.md', 'src/lib/a.ts', 'src/a.ts']);
    expect(tree.map((n) => n.name)).toEqual(['src', 'README.md']);
    const src = tree[0];
    expect(src?.children.map((n) => n.name)).toEqual(['lib', 'a.ts', 'b.ts']);
    expect(src?.children[0]?.children[0]?.path).toBe('src/lib/a.ts');
  });

  it('does not duplicate a folder shared by several files', () => {
    const tree = buildTree(['docs/x.md', 'docs/y.md']);
    expect(tree).toHaveLength(1);
    expect(tree[0]?.children).toHaveLength(2);
  });
});

const mail = (over: Partial<MailThread>): MailThread => ({
  id: '1',
  from: 'Léa Tremblay',
  subject: 'Réunion',
  body: 'Ordre du jour',
  date: '2026-12-17',
  unread: false,
  ...over,
});

describe('filterThreads', () => {
  const threads = [
    mail({ id: 'a', subject: 'Facture décembre' }),
    mail({ id: 'b', from: 'Marc', subject: 'Congé', body: 'Vacances' }),
  ];

  it('keeps everything for an empty query', () => {
    expect(filterThreads(threads, '  ')).toHaveLength(2);
  });

  it('matches accent-insensitively on subject, sender and body', () => {
    expect(filterThreads(threads, 'facture').map((t) => t.id)).toEqual(['a']);
    expect(filterThreads(threads, 'VACANCES').map((t) => t.id)).toEqual(['b']);
    expect(filterThreads(threads, 'lea')).toHaveLength(1);
  });
});

describe('outline', () => {
  it('lists level 1 to 3 headings with their line numbers', () => {
    const md = '# Titre\ntexte\n## Partie\n#### trop profond\n### Sous-partie';
    expect(outline(md)).toEqual([
      { level: 1, text: 'Titre', line: 0 },
      { level: 2, text: 'Partie', line: 2 },
      { level: 3, text: 'Sous-partie', line: 4 },
    ]);
  });
});
