import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// routes.d.mts types the plain-data list that the build script reads too.
import { ROUTES } from '../../../scripts/routes.mjs';
import { ALL_TOPICS, DEV_TOPICS, LIVE_IDS, topicPath, WIKI_TOPICS } from './docTopics';
import { DOGFOOD } from './farm/domain';
import { siteMessages } from './i18n';

const LANGS = ['fr', 'en'] as const;
const SITE_ROUTES: string[] = ROUTES['/design'] ?? [];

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
      ...LANGS.map((l) => t.subtitle[l]),
      ...LANGS.map((l) => t.summary[l]),
      ...LANGS.flatMap((l) => t.body[l]),
      ...(t.snippets ?? []).flatMap((s) => [...LANGS.map((l) => s.caption[l]), s.code]),
    ]);
    for (const text of all) expect(text).not.toContain('—');
  });

  it('give each topic a subtitle in both languages', () => {
    for (const topic of ALL_TOPICS) {
      for (const lang of LANGS) expect(topic.subtitle[lang].trim()).not.toBe('');
    }
  });

  it('open the handbook with the dogfooding rule, quoted from the farm data', () => {
    expect(WIKI_TOPICS[0]?.slug).toBe('dogfooding');
    expect(WIKI_TOPICS[0]?.callout).toBe('dogfood');
    expect(DOGFOOD.docs.en.trim()).not.toBe('');
    expect(DOGFOOD.docs.fr.trim()).not.toBe('');
  });

  it('keep the callout paragraph out of the topic text: it is quoted once, from the farm data', () => {
    const dogfooding = WIKI_TOPICS[0];
    const text = LANGS.flatMap((l) => dogfooding?.body[l] ?? []).join(' ');
    expect(text).not.toContain(DOGFOOD.docs.en);
    expect(text).not.toContain(DOGFOOD.docs.fr);
  });
});

describe('doc snippets', () => {
  const snippets = ALL_TOPICS.flatMap((t) => (t.snippets ?? []).map((s) => ({ topic: t.slug, s })));

  it('have a caption in both languages, code, and a unique id within their topic', () => {
    expect(snippets.length).toBeGreaterThanOrEqual(8);
    for (const topic of ALL_TOPICS) {
      const ids = (topic.snippets ?? []).map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    for (const { s } of snippets) {
      for (const lang of LANGS) expect(s.caption[lang].trim()).not.toBe('');
      expect(s.code.trim()).not.toBe('');
    }
  });

  it('name only live examples that exist', () => {
    for (const { s } of snippets) if (s.live) expect(LIVE_IDS).toContain(s.live);
  });

  it('import only names the Blue Design packages really export', async () => {
    const modules: Record<string, Record<string, unknown>> = {
      '@blue-design/ui': await import('@blue-design/ui'),
      '@blue-design/data': await import('@blue-design/data'),
      '@blue-design/tokens': await import('@blue-design/tokens'),
      '@blue-design/core/storage': await import('@blue-design/core/storage'),
    };
    const importRe = /import\s*\{([^}]+)\}\s*from\s*'(@blue-design\/[a-z/-]+)'/g;
    let checked = 0;
    for (const { topic, s } of snippets) {
      for (const m of s.code.matchAll(importRe)) {
        const mod = modules[m[2] ?? ''];
        expect(mod, `${topic}/${s.id}: unknown package ${m[2]}`).toBeDefined();
        for (const raw of (m[1] ?? '').split(',')) {
          const name = raw.trim().replace(/^type\s+/, '');
          // Type-only imports vanish at runtime, so only values can be checked.
          if (name === '' || raw.trim().startsWith('type ')) continue;
          expect(mod && name in mod, `${topic}/${s.id}: ${name} from ${m[2]}`).toBe(true);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(6);
    // Importing the whole UI barrel is slow on a loaded runner, so the default 5 s is too tight.
  }, 120_000);
});

describe('site messages', () => {
  it('keep French and English keys in parity', async () => {
    const { parityIssues } = await import('@blue-design/i18n');
    expect(parityIssues(siteMessages)).toEqual([]);
  });
});

describe('brand mark', () => {
  it('is a standalone SVG file', () => {
    const svg = readFileSync(
      new URL('../public/brand/blue-design-mark.svg', import.meta.url),
      'utf8',
    );
    expect(svg.trimStart().startsWith('<svg')).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  });
});
