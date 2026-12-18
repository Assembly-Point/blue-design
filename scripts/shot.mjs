// Headless screenshot: node scripts/shot.mjs <url> <out.png> [--w 1280] [--h 800] [--dark] [--full] [--wait 800] [--click css] [--click-text "label"] [--init key=value] [--tour]
// Prints the page title, console errors and the path written, so one call is a full smoke test. --wait-text "X" --wait-gone "X" --timeout ms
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
// Seed localStorage before any script runs. Blue Design onboarding is skipped by default; add more with
// --init key=value (repeatable), e.g. --init tp-onboarded=1 for Blue List. --tour keeps Blue Design onboarding.
const seeds = args.flatMap((a, i) => (a === '--init' ? [args[i + 1]] : []));
if (!args.includes('--tour')) seeds.push('apds.onboarding.v1={"step":0,"done":true}');
await ctx.addInitScript((list) => {
  for (const s of list) {
    const i = s.indexOf('=');
    try {
      localStorage.setItem(s.slice(0, i), s.slice(i + 1));
    } catch {}
  }
}, seeds);
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
page.on('pageerror', (e) => errors.push(`pageerror: ${String(e.message).slice(0, 160)}`));
await page
  .goto(url, { waitUntil: 'load', timeout: 30000 })
  .catch((e) => errors.push(`goto: ${e.message.slice(0, 120)}`));
// --wait-text "X" waits until X is on the page; --wait-gone "X" until it is not (loading overlays).
// --timeout ms bounds both (default 60000). They run before any click.
const limit = Number(opt('timeout', 60000));
const waitText = opt('wait-text', '');
const waitGone = opt('wait-gone', '');
if (waitText)
  await page
    .waitForFunction((t) => document.body.innerText.includes(t), waitText, { timeout: limit })
    .catch(() => errors.push(`wait-text timed out: ${waitText}`));
if (waitGone)
  await page
    .waitForFunction((t) => !document.body.innerText.includes(t), waitGone, { timeout: limit })
    .catch(() => errors.push(`wait-gone timed out: ${waitGone}`));
for (const sel of clicks)
  await page.click(sel, { timeout: 5000 }).catch(() => errors.push(`click failed: ${sel}`));
for (const t of args.flatMap((a, i) => (a === '--click-text' ? [args[i + 1]] : [])))
  await page
    .getByText(t, { exact: false })
    .first()
    .click({ timeout: 5000 })
    .catch(() => errors.push(`click-text failed: ${t}`));
await page.waitForTimeout(Number(opt('wait', 800)));
await page.screenshot({ path: out, fullPage: args.includes('--full') });
console.log(
  `title: ${await page.title()}\nsaved: ${path.resolve(out)}\nconsole errors: ${errors.length}`,
);
for (const e of errors.slice(0, 8)) console.log(`  ${e}`);
await browser.close();
