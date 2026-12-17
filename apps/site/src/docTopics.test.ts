import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// routes.mjs is plain data without a type declaration; the build script reads the same list.
// @ts-expect-error
import { ROUTES } from '../../../scripts/routes.mjs';
import { ALL_TOPICS, DEV_TOPICS, topicPath, WIKI_TOPICS } from './docTopics';
import { siteMessages } from './i18n';

const LANGS = ['fr', 'en'] as const;
const SITE_ROUTES: string[] = ROUTES['/design'];

describe('doc topics', () => {
  it('have unique slugs', () => {
    const slugs = ALL_TOPICS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('keep the wiki and developer groups apart', () => {
    expect(WIKI_TOPICS.every((t) => t.group === 'wiki')).toBe(true);
    expect(DEV_TOPICS.every((t) => t.group === 'docs')).toBe(true);
  });

  it('have a title, a summary and text in both languages', () => {
    for (const topic of ALL_TOPICS) {
      for (const lang of LANGS) {
        expect(topic.title[lang].trim()).not.toBe('');
        expect(topic.summary[lang].trim()).not.toBe('');
        expect(topic.body[lang].length).toBeGreaterThan(0);
        for (const para of topic.body[lang]) expect(para.trim()).not.toBe('');
      }
    }
  });

  it('have the same number of paragraphs in French and English', () => {
    for (const topic of ALL_TOPICS) {
      expect(topic.body.fr.length).toBe(topic.body.en.length);
    }
  });

  it('have a route in the build list, so each link opens a real page', () => {
    for (const topic of ALL_TOPICS) {
      expect(SITE_ROUTES).toContain(topicPath(topic));
    }
  });

  it('never use an em dash', () => {
    const all = ALL_TOPICS.flatMap((t) => [
      ...LANGS.map((l) => t.title[l]),
      ...LANGS.map((l) => t.summary[l]),
      ...LANGS.flatMap((l) => t.body[l]),
    ]);
    for (const text of all) expect(text).not.toContain('—');
  });
});

describe('site messages', () => {
  it('keep French and English keys in parity', async () => {
    const { parityIssues } = await import('@apds/i18n');
    expect(parityIssues(siteMessages)).toEqual([]);
  });
});

describe('brand mark', () => {
  it('is a standalone SVG file', () => {
    const svg = readFileSync(new URL('../public/brand/apds-mark.svg', import.meta.url), 'utf8');
    expect(svg.trimStart().startsWith('<svg')).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  });
});
