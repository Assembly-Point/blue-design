import { describe, expect, it } from 'vitest';
import { buildMeta, formatTitle } from './build.js';
import { wrapText } from './card.js';
import { metaToHtml, rewriteHead } from './html.js';
import { ogRoute } from './route.js';
import { variants } from './variants.js';

const input = {
  app: 'Blue Design',
  page: 'Brand',
  description: 'Blue Design: components, tokens and a wiki.',
  url: 'https://alderoberge.com/design/brand',
  image: { url: 'https://alderoberge.com/design/og/brand.png', alt: 'Blue Design brand card' },
  icons: { svg: '/design/favicon.svg', appleTouch: '/design/apple-touch-icon.png' },
  manifest: '/design/site.webmanifest',
};
const get = (tags: ReturnType<typeof buildMeta>, name: string) =>
  tags.find((t) => t.tag === 'meta' && (t.attrs.property === name || t.attrs.name === name));

describe('buildMeta', () => {
  it('uses the house title format', () => {
    expect(formatTitle('Blue Design', 'Brand')).toBe('Blue Design · Brand');
    expect(formatTitle('Blue Design')).toBe('Blue Design');
    expect(buildMeta(input)[0]).toEqual({ tag: 'title', text: 'Blue Design · Brand' });
  });

  it('emits the full og and twitter set with a 1200x630 image', () => {
    const tags = buildMeta(input);
    const v = (n: string) =>
      (get(tags, n) as unknown as { attrs: { content: string } }).attrs.content;
    expect(v('og:image:width')).toBe('1200');
    expect(v('og:image:height')).toBe('630');
    expect(v('og:image:alt')).toBe('Blue Design brand card');
    expect(v('og:locale')).toBe('fr_CA');
    expect(v('og:locale:alternate')).toBe('en_CA');
    expect(v('twitter:card')).toBe('summary_large_image');
    expect(v('og:title')).toBe('Blue Design · Brand');
    expect(tags).toContainEqual({
      tag: 'link',
      attrs: { rel: 'canonical', href: input.url },
    });
    expect(tags.some((t) => t.tag === 'link' && t.attrs.rel === 'manifest')).toBe(true);
  });

  it('writes light and dark theme colours, iOS web-app tags and safe JSON-LD', () => {
    const tags = buildMeta({
      ...input,
      description: 'Blue Design </script><b>: components and tokens.',
      themeColorLight: '#f6f7f9',
      webApp: { title: 'Blue' },
      structuredData: { category: 'DesignApplication' },
    });
    const themes = tags.filter((t) => t.tag === 'meta' && t.attrs.name === 'theme-color');
    expect(themes.map((t) => (t as { attrs: Record<string, string> }).attrs.media)).toEqual([
      '(prefers-color-scheme: dark)',
      '(prefers-color-scheme: light)',
    ]);
    const value = (n: string) =>
      (get(tags, n) as unknown as { attrs: { content: string } }).attrs.content;
    expect(value('apple-mobile-web-app-title')).toBe('Blue');
    expect(value('apple-mobile-web-app-status-bar-style')).toBe('black-translucent');
    expect(value('color-scheme')).toBe('dark light');
    const script = tags.find((t) => t.tag === 'script') as { text: string };
    expect(script.text).not.toContain('</script>');
    expect(JSON.parse(script.text).description).toContain('</script><b>');
    expect(metaToHtml({ ...input, structuredData: { category: 'X' } })).toContain(
      '<script type="application/ld+json">{"@context"',
    );
  });

  it('rejects incomplete input', () => {
    expect(() => buildMeta({ ...input, description: 'too short' })).toThrow();
    expect(() => buildMeta({ ...input, url: '/relative' })).toThrow();
    expect(() => buildMeta({ ...input, image: { url: input.image.url, alt: '' } })).toThrow();
  });

  it('escapes values in the html string', () => {
    const html = metaToHtml({ ...input, page: 'A "quoted" <b>' });
    expect(html).toContain('<title>Blue Design · A &quot;quoted&quot; &lt;b&gt;</title>');
    expect(html).not.toContain('<b>');
  });
});

describe('rewriteHead', () => {
  it('drops existing tags and appends the route tags', () => {
    const selectors: string[] = [];
    let appended = '';
    class Fake {
      on(sel: string, h: { element: (el: unknown) => void }) {
        selectors.push(sel);
        if (sel === 'head') h.element({ append: (html: string) => (appended = html) });
        return this;
      }
      transform(r: Response) {
        return r;
      }
    }
    const res = new Response('<html></html>');
    expect(rewriteHead(res, input, Fake as never)).toBe(res);
    expect(selectors).toContain('meta[property="og:image"]');
    expect(selectors).toContain('link[rel="canonical"]');
    expect(selectors).toContain('title');
    expect(appended).toContain('og:image:width');
  });
});

describe('cards', () => {
  const tokens = {
    title: 'A very long title that must wrap onto several lines without leaving the card at all',
    subtitle: 'Sub',
    app: 'Blue Design',
    colors: { bg: '#000', panel: '#111', fg: '#fff', mute: '#999', acc: '#27f', accFg: '#fff' },
  };
  it('wraps and truncates with an ellipsis', () => {
    const lines = wrapText(tokens.title, 84, 700, 3);
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines.at(-1)).toMatch(/…$/);
    expect(wrapText('Short', 84, 700, 3)).toEqual(['Short']);
  });
  it('ships the poster variant, which renders 1200x630 svg and escape text', () => {
    expect(variants.map((v) => v.id)).toEqual(['poster']);
    for (const v of variants) {
      const svg = v.render({ ...tokens, title: 'Fish & <Chips>' });
      expect(svg).toContain('width="1200" height="630"');
      expect(svg).toContain('Fish &amp; &lt;Chips&gt;');
      expect(svg).not.toContain('<Chips>');
    }
  });
});

describe('ogRoute', () => {
  const app = ogRoute({
    pages: { home: { title: 'Home', app: 'Blue Design' } },
    toPng: async (svg) => new TextEncoder().encode(svg),
  });
  it('serves known pages as png and 404s the rest', async () => {
    const ok = await app.request('/home.png?skin=light&v=poster');
    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('image/png');
    expect(await ok.text()).toContain('#ffffff');
    expect((await app.request('/nope.png')).status).toBe(404);
    expect((await app.request('/home.png?v=zzz')).status).toBe(400);
    expect((await app.request('/home.png?skin=pink')).status).toBe(400);
  });
});
