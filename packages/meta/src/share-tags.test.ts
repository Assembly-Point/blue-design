import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const apps = ['site', 'demo', 'builder', 'vetos'] as const;
const root = fileURLToPath(new URL('../../../apps/', import.meta.url));

/** Returns the content of the meta tag with the given property or name, or undefined. */
function metaContent(html: string, key: 'property' | 'name', name: string): string | undefined {
  const tags = html.match(/<meta\s[^>]*>/g) ?? [];
  for (const tag of tags) {
    if (new RegExp(`${key}="${name}"`).test(tag)) {
      return tag.match(/content="([^"]*)"/)?.[1];
    }
  }
  return undefined;
}

describe.each(apps)('%s link preview tags', (app) => {
  const html = readFileSync(`${root}${app}/index.html`, 'utf8');

  it('has an absolute og:url and og:image on the 1200 by 630 share card', () => {
    expect(metaContent(html, 'property', 'og:url')).toMatch(/^https:\/\//);
    expect(metaContent(html, 'property', 'og:image')).toMatch(
      /^https:\/\/alderoberge\.com\/design\/og\/[a-z]+-poster\.png$/,
    );
    expect(metaContent(html, 'property', 'og:image:width')).toBe('1200');
    expect(metaContent(html, 'property', 'og:image:height')).toBe('630');
    expect(metaContent(html, 'property', 'og:image:alt')).toBeTruthy();
  });

  it('has a large twitter card that points at the same image', () => {
    expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image');
    expect(metaContent(html, 'name', 'twitter:image')).toBe(
      metaContent(html, 'property', 'og:image'),
    );
  });

  it('gives title and description to both Open Graph and Twitter', () => {
    expect(metaContent(html, 'property', 'og:title')).toBe(
      metaContent(html, 'name', 'twitter:title'),
    );
    expect(metaContent(html, 'property', 'og:description')).toBeTruthy();
    expect(metaContent(html, 'property', 'og:description')).toBe(
      metaContent(html, 'name', 'twitter:description'),
    );
  });

  it('declares its locale and the alternate locale', () => {
    const locale = metaContent(html, 'property', 'og:locale');
    const alternate = metaContent(html, 'property', 'og:locale:alternate');
    expect(locale).toMatch(/^(fr|en)_CA$/);
    expect(alternate).toMatch(/^(fr|en)_CA$/);
    expect(alternate).not.toBe(locale);
  });
});
