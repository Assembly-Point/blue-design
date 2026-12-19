// Headless screenshot: node scripts/shot.mjs <url> <out.png> [--w 1280] [--h 800] [--dark] [--full] [--wait 800] [--click css] [--click-text "label"] [--init key=value] [--tour]
// Prints the page title, console errors and the path written, so one call is a full smoke test. --wait-text "X" --wait-gone "X" --timeout ms --focus css --key K --contextmenu css --hover css --eval js --scroll-bottom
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
// PW_CHROMIUM points at a browser binary when the Playwright download does not match the installed
// package (a cloud session ships one Chromium under /opt/pw-browsers); unset uses Playwright's own.
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM || undefined,
});
const ctx = await browser.newContext({
  viewport: { width: Number(opt('w', 1280)), height: Number(opt('h', 800)) },
  colorScheme: args.includes('--dark') ? 'dark' : 'light',
  ignoreHTTPSErrors: true,
  // --lang fr sets navigator.languages (the app detects its locale from it when nothing is stored): fr-CA for fr, en-CA otherwise.
  locale: opt('lang', 'en') === 'fr' ? 'fr-CA' : 'en-CA',
  // A service worker from an earlier build can serve stale chunks (the graph dock proof showed an old panel). Fresh page every shot.
  serviceWorkers: 'block',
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
    .waitForFunction((t) => document.body.textContent.includes(t), waitText, { timeout: limit })
    .catch(() => errors.push(`wait-text timed out: ${waitText}`));
if (waitGone)
  await page
    .waitForFunction((t) => !document.body.textContent.includes(t), waitGone, { timeout: limit })
    .catch(() => errors.push(`wait-gone timed out: ${waitGone}`));
// --pre-eval "js" runs BEFORE any click (e.g. switch the demo to its 100-node sample, then --click-text acts on it).
for (const js of args.flatMap((a, i) => (a === '--pre-eval' ? [args[i + 1]] : []))) {
  await page.evaluate(js).catch((e) => errors.push(`pre-eval failed: ${String(e).slice(0, 100)}`));
  await page.waitForTimeout(500);
}
for (const sel of clicks)
  await page.click(sel, { timeout: 5000 }).catch(() => errors.push(`click failed: ${sel}`));
for (const t of args.flatMap((a, i) => (a === '--click-text' ? [args[i + 1]] : [])))
  await page
    .getByText(t, { exact: false })
    .first()
    .click({ timeout: 5000 })
    .catch(() => errors.push(`click-text failed: ${t}`));
// More interactions, run in this order after the clicks: --focus css, --key "ArrowRight" (repeatable),
// --contextmenu css, --hover css, --eval "js", --scroll-bottom (scrolls the page and every scrollable area),
// --scroll-to "text|css" (works inside nested scroll containers), --el css (screenshot one element).
const all = (name) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
for (const sel of all('focus'))
  await page.focus(sel, { timeout: 5000 }).catch(() => errors.push(`focus failed: ${sel}`));
for (const k of all('key'))
  await page.keyboard.press(k).catch(() => errors.push(`key failed: ${k}`));
for (const sel of all('contextmenu'))
  await page
    .click(sel, { button: 'right', timeout: 5000 })
    .catch(() => errors.push(`contextmenu failed: ${sel}`));
for (const sel of all('hover'))
  await page.hover(sel, { timeout: 5000 }).catch(() => errors.push(`hover failed: ${sel}`));
// --eval results (if not undefined) are printed as "eval: <json>" so a measurement needs no title trick.
const evalOut = [];
for (const js of all('eval')) {
  const r = await page
    .evaluate(js)
    .catch((e) => errors.push(`eval failed: ${String(e).slice(0, 100)}`));
  if (r !== undefined) evalOut.push(JSON.stringify(r));
}
if (args.includes('--scroll-bottom'))
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) {
      if (el.scrollHeight > el.clientHeight + 20) el.scrollTop = el.scrollHeight;
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
// --scroll-to "text or css": scrolls the first match into view through nested scroll containers.
// --el "css": screenshot only that element (after --scroll-to), padded by nothing.
for (const target of all('scroll-to')) {
  const byText = page.getByText(target, { exact: false }).first();
  const loc = (await page
    .locator(target)
    .count()
    .catch(() => 0))
    ? page.locator(target).first()
    : byText;
  await loc
    .scrollIntoViewIfNeeded({ timeout: 5000 })
    .catch(() => errors.push(`scroll-to failed: ${target}`));
}
await page.waitForTimeout(Number(opt('wait', 800)));
const elSel = all('el')[0];
if (elSel) {
  await page
    .locator(elSel)
    .first()
    .screenshot({ path: out, timeout: 5000 })
    .catch((e) => errors.push(`el failed: ${String(e).slice(0, 100)}`));
} else await page.screenshot({ path: out, fullPage: args.includes('--full') });
console.log(
  `title: ${await page.title()}\nsaved: ${path.resolve(out)}\nconsole errors: ${errors.length}`,
);
for (const r of evalOut) console.log(`eval: ${r}`);
for (const e of errors.slice(0, 8)) console.log(`  ${e}`);
await browser.close();
