import { expect, test } from '@playwright/test';
import { ALSO_READ, SOURCES } from '../../src/kinship/index.ts';

for (const width of [360, 768, 1440]) {
  test(`sources page opens from the footer and lists every source at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/?me=f');
    const nav = page.getByRole('navigation', { name: 'Pages' });
    await expect(nav.getByRole('link', { name: 'Sources' })).toHaveCount(0);
    await page.getByRole('contentinfo').getByRole('link', { name: 'Sources' }).click();
    await expect(page).toHaveURL(/\/sources\?me=f$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where the words come from');
    for (const { title, url } of [...Object.values(SOURCES), ...ALSO_READ]) {
      await expect(page.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', url);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
    ).toBeLessThanOrEqual(0);
    await page.screenshot({
      path: `tmp/screenshots/sources-${width}.png`,
      fullPage: true,
      animations: 'disabled'
    });
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where the words come from');
    await page.getByRole('link', { name: 'See it in the builder' }).click();
    await expect(page).toHaveURL(/c=buba\.didi\.chhori/);
  });
}
