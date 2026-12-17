/**
 * check-footer.mjs: fails when an app loses its build footer.
 * Why: parallel agents once overwrote Layout.tsx and silently dropped <Footer> from the site.
 * It checks that each app renders <Footer> and that its vite config injects buildDefines().
 * Add an app here when it gets a footer.
 */
import { readFileSync } from 'node:fs';

const APPS = [
  ['apps/site', 'src/Layout.tsx'],
  ['apps/demo', 'src/Layout.tsx'],
  ['apps/builder', 'src/App.tsx'],
];

let bad = 0;
for (const [dir, view] of APPS) {
  if (!readFileSync(`${dir}/${view}`, 'utf8').includes('<Footer')) {
    console.error(`${dir}/${view}: <Footer> is missing`);
    bad++;
  }
  if (!readFileSync(`${dir}/vite.config.ts`, 'utf8').includes('buildDefines(')) {
    console.error(`${dir}/vite.config.ts: buildDefines() is missing`);
    bad++;
  }
}
if (bad) process.exit(1);
console.log(`ok: footer in ${APPS.length} apps`);
