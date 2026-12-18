/**
 * adaptive.spec.ts: end-to-end test of the economy switch on a weak device
 * This Playwright test checks the whole adaptive performance story in a real browser, not just in unit tests.
 * It hides the GPU name so the page starts in full mode, then the device simulator makes the page look weak.
 * The test expects the page to switch to economy with a top-right toast, and then expects Undo to bring the previous mode back.
 * It runs against the built site served by the Worker, so the same path real visitors use is covered.
 * If it fails, check the controller timing constants first, because the test waits for them to elapse.
 */

import { expect, test } from '@playwright/test';

test('a weak device switches to economy with a top-right toast, and Undo restores', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  // Headless Chromium renders in software, which Auto rightly treats as weak. Hide the GPU name
  // so the page starts in full mode and the simulator is the only thing that lowers it.
  await page.addInitScript(() => {
    const get = WebGLRenderingContext.prototype.getExtension;
    WebGLRenderingContext.prototype.getExtension = function (
      this: WebGLRenderingContext,
      name: string,
      // biome-ignore lint/suspicious/noExplicitAny: mirrors the WebGL getParameter signature in a test stub
    ): any {
      return name === 'WEBGL_debug_renderer_info'
        ? null
        : (get as (n: string) => unknown).call(this, name);
    };
  });
  await page.goto('/design/app/operations');
  const html = page.locator('html');
  await expect(html).not.toHaveAttribute('data-perf', 'economy');

  await page.getByRole('button', { name: 'Weak device' }).click();
  await expect(html).toHaveAttribute('data-perf', 'economy');
  await expect(
    page.locator('.blue-design-econ:not(.blue-design-econ--icon)').first(),
  ).toBeVisible();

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
