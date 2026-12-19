/**
 * html.ts: writes the link-preview tags into the HTML a crawler receives.
 *
 * Where it lives: packages/meta. Social crawlers (Messenger, Facebook, Slack, and so on) read the HTML and
 * do not run JavaScript, so the tags must be in the first response. This file is how the Worker puts them there.
 *
 * What it gives you: tagToHtml and metaToHtml turn the tags from build.ts into <meta> and <title> strings,
 * escapeHtml protects any text that goes into an attribute, and rewriteHead uses the Cloudflare HTMLRewriter
 * (the Worker's streaming HTML editor) to replace the head of an existing page. HTMLRewriter is typed locally
 * because the Workers types are not part of this tsconfig.
 *
 * Worth knowing: escape any text you put into an attribute with escapeHtml, so a title with quotes or an
 * ampersand cannot break the markup.
 */
import { buildMeta } from './build.js';
import type { HeadTag, MetaInput } from './schema.js';

/** Minimal HTMLRewriter surface used here (the Workers global; its types are not in this tsconfig). */
interface HTMLRewriter {
  on(
    selector: string,
    // biome-ignore lint/suspicious/noExplicitAny: Workers HTMLRewriter handler element type
    handlers: { element(el: never): void } | { element(el: any): void },
  ): HTMLRewriter;
  transform(response: Response): Response;
}

export function escapeHtml(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function tagToHtml(t: HeadTag): string {
  if (t.tag === 'title') return `<title>${escapeHtml(t.text)}</title>`;
  const attrs = Object.entries(t.attrs)
    .map(([k, v]) => `${k}="${escapeHtml(v)}"`)
    .join(' ');
  // Script text is not HTML-escaped: build.ts already wrote "<" as \u003c, and entities would
  // corrupt the JSON (a script body is raw text, so &quot; would stay as six characters).
  if (t.tag === 'script') return `<script ${attrs}>${t.text}</script>`;
  return `<${t.tag} ${attrs}>`;
}

/** The head tags as an HTML string, one tag per line. */
export function metaToHtml(input: MetaInput): string {
  return buildMeta(input).map(tagToHtml).join('\n');
}

/** CSS selector that finds the tag a page already ships, so it can be replaced rather than duplicated. */
function selectorFor(t: HeadTag): string | null {
  if (t.tag === 'title') return 'title';
  if (t.tag === 'script') return 'script[type="application/ld+json"]';
  if (t.tag === 'link') {
    const rel = t.attrs.rel;
    return rel === 'canonical' ||
      rel === 'manifest' ||
      rel === 'apple-touch-icon' ||
      rel === 'icon' ||
      rel === 'mask-icon'
      ? `link[rel="${rel}"]`
      : null;
  }
  const key = t.attrs.property ? 'property' : 'name';
  const name = t.attrs[key];
  if (!name) return null;
  // og:locale:alternate repeats, so those are removed as a group below.
  return `meta[${key}="${name}"]`;
}

/**
 * Per-route previews for single-page apps: crawlers do not run JS, so the Worker rewrites the static
 * index.html head. Existing og/twitter/description/canonical tags are dropped and replaced by the
 * route's tags, appended to <head>. Works with the Workers HTMLRewriter global.
 */
export function rewriteHead(
  response: Response,
  input: MetaInput,
  Rewriter: new () => HTMLRewriter = (
    globalThis as unknown as { HTMLRewriter: new () => HTMLRewriter }
  ).HTMLRewriter,
): Response {
  const tags = buildMeta(input);
  const drop = { element: (el: { remove(): void }) => el.remove() };
  const rw = new Rewriter();
  const seen = new Set<string>();
  for (const t of tags) {
    const sel = selectorFor(t);
    if (sel && !seen.has(sel)) {
      seen.add(sel);
      rw.on(sel, drop);
    }
  }
  rw.on('meta[property="og:locale:alternate"]', drop);
  rw.on('meta[name="robots"]', drop);
  const html = tags.map(tagToHtml).join('\n');
  rw.on('head', {
    element: (el: { append(s: string, o: { html: boolean }): void }) =>
      el.append(html, { html: true }),
  });
  return rw.transform(response);
}
