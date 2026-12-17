import { describe, expect, it } from 'vitest';
import { parseBlogMarkdown } from './blog-markdown';

const SOURCE = `---
date: 2026-12-18
tags: release, annonce
---
## fr
title: Nouveau panneau
summary: Le panneau est redimensionnable.

Premier paragraphe
sur deux lignes.

Second paragraphe.

## en
title: New panel
summary: The panel can be resized.

First paragraph.
`;

describe('parseBlogMarkdown', () => {
  it('builds a SitePost from frontmatter and both language sections', () => {
    const post = parseBlogMarkdown(SOURCE, 'nouveau-panneau');
    expect(post).toEqual({
      slug: 'nouveau-panneau',
      date: '2026-12-18',
      tags: ['release', 'annonce'],
      text: {
        fr: {
          title: 'Nouveau panneau',
          summary: 'Le panneau est redimensionnable.',
          body: ['Premier paragraphe sur deux lignes.', 'Second paragraphe.'],
        },
        en: {
          title: 'New panel',
          summary: 'The panel can be resized.',
          body: ['First paragraph.'],
        },
      },
    });
  });

  it('leaves tags out when the frontmatter has none', () => {
    const post = parseBlogMarkdown(SOURCE.replace(/tags:.*\n/, ''), 'a-post');
    expect('tags' in post).toBe(false);
  });

  it('rejects a bad slug, a bad date and a missing language', () => {
    expect(() => parseBlogMarkdown(SOURCE, 'Bad_Slug')).toThrow(/slug/);
    expect(() => parseBlogMarkdown(SOURCE.replace('2026-12-18', '18/12/2026'), 'ok')).toThrow(
      /date/,
    );
    const onlyFr = SOURCE.slice(0, SOURCE.indexOf('## en'));
    expect(() => parseBlogMarkdown(onlyFr, 'ok')).toThrow(/"## en"/);
  });

  it('rejects a section without a title or summary', () => {
    const noSummary = SOURCE.replace('summary: The panel can be resized.\n', '');
    expect(() => parseBlogMarkdown(noSummary, 'ok')).toThrow(/title, summary/);
  });
});
