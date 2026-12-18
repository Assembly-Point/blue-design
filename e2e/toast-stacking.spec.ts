import { expect, test } from '@playwright/test';

// Identical toasts stack into one with a (n) count; a different one stays separate.
test('identical toasts stack into one with a count', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/design/app/operations');

  const toasts = page.locator('[aria-live="polite"]').getByRole('status');
  // The Notifications section holds the level buttons; scope to it, since 'info' also names another button.
  const notifications = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Notifications', exact: true }) });
  const info = notifications.getByRole('button', { name: 'info', exact: true });

  for (let i = 0; i < 3; i++) await info.click();
  await expect(toasts.filter({ hasText: 'A info notification' })).toHaveCount(1);
  await expect(toasts.filter({ hasText: /\(3\)/ })).toHaveCount(1);

  await notifications.getByRole('button', { name: 'success', exact: true }).click();
  await expect(toasts).toHaveCount(2);
});
