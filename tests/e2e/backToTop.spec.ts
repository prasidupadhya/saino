import { expect, test } from '@playwright/test';

for (const path of ['/sources', '/dictionary']) {
  test(`the arrow brings ${path} back to the top`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    const arrow = page.getByRole('button', { name: 'Back to top' });
    await expect(arrow).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(arrow).toBeVisible();

    // It must not cover the Sources link at the very bottom.
    const a = (await arrow.boundingBox())!;
    const link = (await page.getByRole('contentinfo').getByRole('link', { name: 'Sources' }).boundingBox())!;
    expect(link.x + link.width).toBeLessThanOrEqual(a.x);

    await arrow.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(arrow).toHaveCount(0);
  });
}
