import { expect, test } from '@playwright/test';

const stage = (page: import('@playwright/test').Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('follows the device, then remembers the switch, with the colours set before the first paint', async ({
  browser
}) => {
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  // The very first HTML already has the theme, before any script from the app runs.
  const firstPaint: string[] = [];
  page.on('domcontentloaded', async () => {
    firstPaint.push(await page.evaluate(() => document.documentElement.dataset.theme ?? ''));
  });
  await page.goto('/?me=m&c=didi.chhora');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(firstPaint).toEqual(['dark']);
  expect(await stage(page)).toBe('rgb(23, 34, 38)');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#172226');

  const toggle = page.getByRole('button', { name: 'Dark mode' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await stage(page)).toBe('rgb(169, 196, 187)');

  // The choice wins over the device setting on the next visit and on other pages.
  await page.goto('/dictionary');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
  await context.close();
});

test('text on paper stays dark in both themes', async ({ browser }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.goto('/?me=m&c=didi.chhora');
    const colours = await page.evaluate(() =>
      ['.answer-card', '.bubble', '.key', '.pill-primary'].map(
        (s) => getComputedStyle(document.querySelector(s)!).color
      )
    );
    expect(colours, colorScheme).toEqual(Array(4).fill('rgb(29, 27, 22)'));
    await context.close();
  }
});

for (const path of ['/', '/dictionary', '/quiz', '/sources']) {
  test(`${path} is dark before the app starts`, async ({ browser }) => {
    const page = await browser.newPage({ colorScheme: 'dark' });
    await page.route('**/*.js', (route) => route.abort());
    await page.route('**/*.css', (route) => route.abort());
    await page.goto(path);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(23, 34, 38)');
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(`https://nepalisaino.vercel.app${path}`);
    await page.close();
  });
}
