import { expect, test } from '@playwright/test';

test('a weak device switches to economy with a top-right toast, and Undo restores', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  // Headless Chromium renders in software, which Auto rightly treats as weak. Hide the GPU name
  // so the page starts in full mode and the simulator is the only thing that lowers it.
  await page.addInitScript(() => {
    const get = WebGLRenderingContext.prototype.getExtension;
    WebGLRenderingContext.prototype.getExtension = function (name: string) {
      return name === 'WEBGL_debug_renderer_info' ? null : get.call(this, name);
    };
  });
  await page.goto('/design/demo/');
  const html = page.locator('html');
  await expect(html).not.toHaveAttribute('data-perf', 'economy');

  await page.getByRole('button', { name: 'Weak device' }).click();
  await expect(html).toHaveAttribute('data-perf', 'economy');
  await expect(page.locator('.apds-econ:not(.apds-econ--icon)').first()).toBeVisible();

  const toast = page
    .locator('[aria-live="polite"]')
    .getByRole('status')
    .filter({ hasText: /economy/i });
  await expect(toast).toBeVisible();
  const box = await toast.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    expect(box.y).toBeLessThan(200);
    expect(box.x + box.width).toBeGreaterThan(1280 / 2);
  }

  await toast.getByRole('button', { name: 'Undo' }).click();
  await expect(html).not.toHaveAttribute('data-perf', 'economy');
});
