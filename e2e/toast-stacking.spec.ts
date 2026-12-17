import { expect, test } from '@playwright/test';

// Identical toasts stack into one with a (n) count. Different toasts stay separate.
test('identical toasts stack into one with a count, different toasts stay separate', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/design/demo/');

  const toasts = page.locator('[aria-live="polite"]').getByRole('status');

  await page.getByRole('button', { name: 'Fire the same toast 5 times' }).click();
  const stacked = toasts.filter({ hasText: /\(5\)/ });
  await expect(stacked).toHaveCount(1);
  await expect(stacked).toBeVisible();

  await page.getByRole('button', { name: 'Fire a different toast each time' }).click();
  await expect.poll(() => toasts.count()).toBeGreaterThan(1);
});
