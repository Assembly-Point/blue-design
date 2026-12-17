#!/usr/bin/env node
// Validates the link preview of a URL the way Messenger would see it (no JS run).
// Usage: node packages/meta/scripts/check-preview.mjs <url> [--json]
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
if (/^https:\/\//.test(m('og:image'))) {
  try {
    const img = await fetch(m('og:image'), { headers: { 'user-agent': UA } });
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
