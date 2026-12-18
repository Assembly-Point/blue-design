// Prints every live Blue Design page URL (one per line) so scouts and implementers can jump straight to a demo.
// Usage: node scripts/demo-urls.mjs [filter] [--base https://alderoberge.com]
import { ROUTES } from './routes.mjs';

const args = process.argv.slice(2);
const bi = args.indexOf('--base');
const base = bi >= 0 ? args[bi + 1] : 'https://alderoberge.com';
const filter = args.find((a, i) => !a.startsWith('--') && i !== bi + 1) ?? '';
for (const [prefix, pages] of Object.entries(ROUTES))
  for (const p of ['', ...pages]) {
    const url = `${base}${prefix}${p ? `/${p}` : ''}/`;
    if (url.includes(filter)) console.log(url);
  }
