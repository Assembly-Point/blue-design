/**
 * check-requirements.mjs: fails when a requirement is claimed done without proof
 * 1. Every "done" roadmap item names a package, a demoRoute and a testFile that exist (or carries an "exempt" reason).
 * 2. Every app index.html has og:title/description/image/url and twitter:card/image, so shared links show a card.
 * 3. Scrollbars stay themed: the global rule uses the scrollbar tokens, and no stylesheet hard-codes scrollbar colours.
 * Add a new app by giving it full meta; add a done item by filling package, demoRoute and testFile.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const errors = [];
const roadmap = JSON.parse(readFileSync('site/roadmap.json', 'utf8'));
for (const i of roadmap.items.filter((x) => x.s === 'done')) {
  if (i.exempt) continue;
  for (const k of ['package', 'demoRoute', 'testFile'])
    if (!i[k]) errors.push(`done item "${i.t}" has no ${k}`);
  if (i.package && !existsSync(i.package)) errors.push(`"${i.t}": package ${i.package} not found`);
  if (i.testFile && !existsSync(i.testFile))
    errors.push(`"${i.t}": testFile ${i.testFile} not found`);
  if (i.demoRoute && !i.demoRoute.startsWith('/'))
    errors.push(`"${i.t}": demoRoute must start with /`);
}

const need = ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card', 'twitter:image'];
for (const app of readdirSync('apps')) {
  const f = join('apps', app, 'index.html');
  if (!existsSync(f)) continue;
  const html = readFileSync(f, 'utf8');
  for (const n of need)
    if (!new RegExp(`(?:property|name)="${n}"\\s+content="[^"]+"`).test(html))
      errors.push(`${f}: missing ${n}`);
}

const tokens = readFileSync('packages/tokens/src/tokens.css', 'utf8');
if (
  !/scrollbar-color:\s*var\(--ap-scrollbar-thumb\)/.test(tokens) ||
  !tokens.includes('::-webkit-scrollbar')
)
  errors.push('packages/tokens/src/tokens.css: global themed scrollbar rule is missing');
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    ['node_modules', 'dist', 'tmp'].includes(e.name)
      ? []
      : e.isDirectory()
        ? walk(join(dir, e.name))
        : [join(dir, e.name)],
  );
for (const f of [...walk('apps'), ...walk('packages')].map((x) => x.split('\\').join('/'))) {
  if (
    !f.endsWith('.css') ||
    f.endsWith('tokens/src/tokens.css') ||
    f.endsWith('tokens/src/skins.css')
  )
    continue;
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((l, n) => {
      if (/scrollbar-color\s*:/.test(l) && !/var\(--ap-scrollbar/.test(l))
        errors.push(`${f}:${n + 1}: scrollbar colour not from tokens`);
    });
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('ok: requirements, app meta and scrollbars');
