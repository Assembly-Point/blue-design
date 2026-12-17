// Headless screenshot for agents: node scripts/shot.mjs <url> <out.png> [--w 1280] [--h 800] [--dark] [--full] [--wait 800] [--click "css"]...
// Prints the page title, console errors and the path written, so one call is a full smoke test.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const [url, out] = args;
const opt = (name, d) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? d : args[i + 1];
};
const clicks = args.flatMap((a, i) => (a === '--click' ? [args[i + 1]] : []));
if (!url || !out) {
  console.log(
    'usage: shot.mjs <url> <out.png> [--w N] [--h N] [--dark] [--full] [--wait ms] [--click css]',
  );
  process.exit(1);
}
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: Number(opt('w', 1280)), height: Number(opt('h', 800)) },
  colorScheme: args.includes('--dark') ? 'dark' : 'light',
  ignoreHTTPSErrors: true,
});
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
page.on('pageerror', (e) => errors.push(`pageerror: ${String(e.message).slice(0, 160)}`));
await page
  .goto(url, { waitUntil: 'load', timeout: 30000 })
  .catch((e) => errors.push(`goto: ${e.message.slice(0, 120)}`));
for (const sel of clicks)
  await page.click(sel, { timeout: 5000 }).catch(() => errors.push(`click failed: ${sel}`));
await page.waitForTimeout(Number(opt('wait', 800)));
await page.screenshot({ path: out, fullPage: args.includes('--full') });
console.log(
  `title: ${await page.title()}\nsaved: ${path.resolve(out)}\nconsole errors: ${errors.length}`,
);
for (const e of errors.slice(0, 8)) console.log(`  ${e}`);
await browser.close();
