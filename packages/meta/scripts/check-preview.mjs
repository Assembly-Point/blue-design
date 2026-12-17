#!/usr/bin/env node
/**
 * check-preview.mjs: a command-line check of what a link preview looks like to Messenger or Facebook.
 *
 * Where it lives: packages/meta/scripts, run by hand (or by CI) after a page changes. The apps rely on
 * the og: and twitter: tags from packages/meta to show a rich card when a link is pasted.
 *
 * What it does: it downloads one URL the way a social crawler does (no JavaScript runs) and checks the
 * title, description, the 1200 x 630 og:image, its alt text, the locale and the twitter:card value. It
 * prints the findings, and --json gives the same result as data.
 *
 * Usage: node packages/meta/scripts/check-preview.mjs <url> [--json]. A missing URL exits with code 2.
 *
 * Worth knowing: a crawler does not run your client code, so a tag added only by a React effect will
 * fail this check. Render the tags on the server (rewriteHead in html.ts) instead.
 */
const url = process.argv[2];
if (!url || url.startsWith('-')) {
  console.error('usage: check-preview.mjs <url> [--json]');
  process.exit(2);
}
const UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const res = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' });
const html = await res.text();
check('page responds 200', res.status === 200, `status ${res.status}`);
check('content-type is html', (res.headers.get('content-type') ?? '').includes('text/html'));

const head = html.split(/<\/head>/i)[0] ?? html;
const metas = {};
for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
  const key = /(?:property|name)\s*=\s*"([^"]+)"/i.exec(tag)?.[1];
  const content = /content\s*=\s*"([^"]*)"/i.exec(tag)?.[1];
  if (key && content !== undefined) metas[key] = [...(metas[key] ?? []), decode(content)];
}
const m = (k) => metas[k]?.[0] ?? '';
const link = (rel) => new RegExp(`<link\\b[^>]*rel="${rel}"[^>]*>`, 'i').exec(head)?.[0] ?? '';
const href = (tag) => decode(/href\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? '');

const title = decode(/<title[^>]*>([^<]*)<\/title>/i.exec(head)?.[1] ?? '');
check('title present', title);
check(
  'title is "App name · Page" or the app name alone',
  title && !/ [-|–—] /.test(title) && !/[—–]/.test(title),
  title,
);
check(
  'description 20-200 chars',
  m('description').length >= 20 && m('description').length <= 200,
  `${m('description').length}`,
);
check(
  'canonical is absolute https',
  /^https:\/\//.test(href(link('canonical'))),
  href(link('canonical')),
);
check('theme-color is hex', /^#[0-9a-f]{6}$/i.test(m('theme-color')), m('theme-color'));
check('og:type', m('og:type'));
check('og:site_name', m('og:site_name'));
check('og:locale like fr_CA', /^[a-z]{2}_[A-Z]{2}$/.test(m('og:locale')), m('og:locale'));
check('og:locale:alternate', metas['og:locale:alternate']?.length);
check('og:title matches title', m('og:title') === title, m('og:title'));
check('og:description present', m('og:description'));
check('og:url is absolute https', /^https:\/\//.test(m('og:url')), m('og:url'));
check('og:image is absolute https', /^https:\/\//.test(m('og:image')), m('og:image'));
check('og:image:width = 1200', m('og:image:width') === '1200', m('og:image:width'));
check('og:image:height = 630', m('og:image:height') === '630', m('og:image:height'));
check('og:image:alt', m('og:image:alt'));
check(
  'twitter:card = summary_large_image',
  m('twitter:card') === 'summary_large_image',
  m('twitter:card'),
);
for (const k of ['twitter:title', 'twitter:description', 'twitter:image']) check(k, m(k));
check('icon link', link('icon') || link('apple-touch-icon'));
check('manifest link', link('manifest'));

// Image: reachable, a PNG or JPEG, real dimensions 1200x630, under 8 MB (Facebook limit).
// A local run (localhost) fetches the card from the same local server, since production may not have it yet.
const local = ['localhost', '127.0.0.1'].includes(new URL(url).hostname);
const imageUrl = local
  ? m('og:image').replace(/^https:\/\/[^/]+/, new URL(url).origin)
  : m('og:image');
if (/^https:\/\//.test(m('og:image'))) {
  try {
    const img = await fetch(imageUrl, { headers: { 'user-agent': UA } });
    const buf = new Uint8Array(await img.arrayBuffer());
    const ct = img.headers.get('content-type') ?? '';
    check('image reachable (200)', img.status === 200, `status ${img.status}`);
    check('image content-type is png or jpeg', /image\/(png|jpeg)/.test(ct), ct);
    check('image under 8 MB', buf.length < 8 * 1024 * 1024, `${buf.length} bytes`);
    const dv = new DataView(buf.buffer);
    const isPng = buf[0] === 0x89 && buf[1] === 0x50;
    if (isPng) {
      const w = dv.getUint32(16),
        h = dv.getUint32(20);
      check('image is really 1200x630', w === 1200 && h === 630, `${w}x${h}`);
    } else check('image dimensions readable (PNG only)', false, 'not a PNG, size not checked');
  } catch (e) {
    check('image reachable (200)', false, String(e));
  }
}

const failed = results.filter((r) => !r.ok);
if (process.argv.includes('--json')) console.log(JSON.stringify({ url, results }, null, 2));
else {
  for (const r of results)
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed for ${url}`);
}
process.exit(failed.length ? 1 : 0);
