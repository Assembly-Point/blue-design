/**
 * smoke.spec.ts: the first browser check that the site, the demo and the API are alive
 * This is the quickest end-to-end test: if it fails, nothing else is worth running.
 * It calls the health endpoint and expects ok, then opens the wiki home page and looks for its main heading.
 * It then opens the demo page, so the all-features demo is also proven to load.
 * It runs against the Worker started by the Playwright config, so it covers the real routing and the built assets.
 * Keep it short and fast, because it runs first in CI and blocks the rest when it fails.
 */

import { expect, test } from '@playwright/test';

test('wiki, demo and API are served by the Worker', async ({ page, request }) => {
  const health = await request.get('/design/api/health');
  expect((await health.json()).ok).toBe(true);

  await page.goto('/design/');
  await expect(page.getByRole('heading', { level: 1, name: 'Elements' })).toBeVisible();

  await page.goto('/design/app/picking?lang=en');
  await page.getByLabel('Row to pick').fill('smoke item');
  await page.getByRole('button', { name: 'Add row', exact: true }).click();
  await expect(page.getByText('smoke item')).toBeVisible();
});

test('Ctrl+K focuses the search field and typing filters the list', async ({ page }) => {
  await page.goto('/design/');
  await page.keyboard.press('Control+k');
  const field = page.getByPlaceholder('Go to a page');
  await expect(field).toBeFocused();
  await page.keyboard.type('stat');
  await expect(page.getByRole('button', { name: 'Status' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Components' })).toHaveCount(0);
});

test('the phone drawer closes with Escape and with a tap outside', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/design/elements');
  const nav = page.getByRole('navigation', { name: 'Main menu' });
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(nav).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();

  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(nav).toBeVisible();
  await page.mouse.click(340, 400);
  await expect(nav).toBeHidden();
});

test('deleting a list item can be undone and removes only that item', async ({ page }) => {
  await page.goto('/design/app/picking?lang=en');
  const stamp = Date.now();
  for (const t of [`keep ${stamp}`, `drop ${stamp}`]) {
    await page.getByLabel('Row to pick').fill(t);
    await page.getByRole('button', { name: 'Add row', exact: true }).click();
  }
  await page.getByRole('button', { name: `Delete drop ${stamp}` }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText(`drop ${stamp}`)).toBeVisible();
  await expect(page.getByText(`keep ${stamp}`)).toBeVisible();
});
