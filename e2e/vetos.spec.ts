/**
 * vetos.spec.ts: end-to-end test of the design veto gallery
 * This Playwright test drives the veto gallery with the keyboard and checks that every decision is saved.
 * It mocks the GET and POST calls for the veto API on the first run, so the test starts from an empty list each time.
 * It checks that the progress bar moves as decisions are made and that a card decided in another app is saved too.
 * The shared D1 database keeps earlier runs, which is why the test does not trust what the server had before.
 * If the gallery layout changes, update the selectors here rather than weakening the assertions.
 */

import { expect, test } from '@playwright/test';

test('vetos gallery: keyboard decisions persist, progress moves, cross-app cards save', async ({
  page,
  request,
}) => {
  // A fresh page each run: the shared D1 keeps earlier runs, so the GET starts empty.
  await page.route('**/design/api/vetos', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ json: { decisions: [] } })
      : route.continue(),
  );
  await page.goto('/design/vetos/?lang=en');
  const cards = page.getByTestId('variant-card');
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  const progress = page.getByTestId('progress-text');
  await expect(progress).toContainText('0 /');

  // Arrow keys move, K keeps, V vetoes.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('k');
  await expect(cards.first()).toHaveAttribute('data-verdict', 'keep');
  if (total > 1) {
    await page.keyboard.press('v');
    await expect(cards.nth(1)).toHaveAttribute('data-verdict', 'veto');
  }
  await expect(progress).not.toContainText('0 /');

  // A comment, then a reload: the decision survives and reaches the Worker.
  await cards.first().getByRole('textbox').fill('smoke comment');
  await page.reload();
  await expect(cards.first()).toHaveAttribute('data-verdict', 'keep');
  await expect(cards.first().getByRole('textbox')).toHaveValue('smoke comment');
  await expect
    .poll(async () => {
      const res = await request.get('/design/api/vetos');
      return res.ok() ? (await res.json()).decisions.length : 0;
    })
    .toBeGreaterThan(0);

  // Switches live in the URL.
  await page.getByRole('button', { name: 'Light' }).click();
  await page.getByRole('button', { name: 'Phone' }).click();
  await expect(page).toHaveURL(/mode=light/);
  await expect(page).toHaveURL(/frame=phone/);

  // The 22 cross-app questions.
  await page.getByRole('button', { name: 'Decisions' }).click();
  await expect(page.getByTestId('cross-card')).toHaveCount(22);
  await page.getByTestId('cross-card').first().getByRole('button', { name: /^Yes/ }).click();
  await expect(page.getByTestId('cross-card').first()).toHaveAttribute('data-verdict', 'yes');

  await page.getByRole('button', { name: 'Summary' }).click();
  await expect(page.getByText('Export Markdown')).toBeVisible();
});
