/**
 * smoke.spec.ts: the one end-to-end check that the Blue Design Builder still does its core job.
 *
 * Where it lives: apps/builder/e2e, run by Playwright with playwright.config.ts.
 * Problem: unit tests cannot prove that a drag from the palette really lands on the canvas, or
 * that the export downloads a file. This test proves both in a real browser.
 * What it does: clears the saved project in IndexedDB so the run starts empty, drags a button
 * onto the canvas, exports the page as HTML, and checks the downloaded file contains that button.
 * Gotcha: it wipes the builder's local save first, so it is safe on a fresh profile but will
 * erase a page you were building in the same browser.
 */
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('drag a button onto the canvas and export it as HTML', async ({ page }) => {
  await page.goto('/design/builder/');
  await page.evaluate(() => indexedDB.deleteDatabase('apds-builder'));
  await page.reload();

  await page.getByTestId('palette-button').dragTo(page.getByTestId('canvas'), {
    targetPosition: { x: 200, y: 120 },
  });
  await expect(page.getByTestId('canvas').getByRole('button', { name: 'Button' })).toBeVisible();
  await expect(page.getByTestId('inspector')).toBeVisible();

  // Edit through the inspector generated from the Zod schema.
  await page.getByLabel('Label', { exact: true }).fill('Launch');
  await expect(page.getByTestId('canvas').getByRole('button', { name: 'Launch' })).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export HTML' }).click();
  const file = await (await download).path();
  const html = await readFile(file, 'utf8');
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('<button class="ap-btn"');
  expect(html).toContain('Launch');
  expect(html).toContain('--ap-acc:');

  // Undo removes it, autosave survives a reload.
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByTestId('canvas').getByRole('button', { name: 'Launch' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(page.getByText('Saved locally')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('canvas').locator('.ap-btn')).toHaveCount(1);
});

// The built CSS reads the mode on <html> only: without it, the colours stay on the system theme.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`the theme button changes the page mode on a ${colorScheme} system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('./');
    const root = page.locator('html');
    await expect(root).toHaveAttribute('data-mode', 'dark');
    await page.getByRole('button', { name: /Switch to light|Passer au mode clair/ }).click();
    await expect(root).toHaveAttribute('data-mode', 'light');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(246, 247, 249)');
  });
}
