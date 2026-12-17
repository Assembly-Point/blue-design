import { expect, test } from '@playwright/test';

test('wiki, demo and API are served by the Worker', async ({ page, request }) => {
  const health = await request.get('/design/api/health');
  expect((await health.json()).ok).toBe(true);

  await page.goto('/design/');
  await expect(
    page.getByRole('heading', { name: 'Computers should be our friends' }),
  ).toBeVisible();

  await page.goto('/design/demo/sync');
  await page.getByLabel('New item').fill('smoke item');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText('smoke item')).toBeVisible();
});
