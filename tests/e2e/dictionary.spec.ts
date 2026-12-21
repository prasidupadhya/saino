import { expect, test } from '@playwright/test';

for (const width of [360, 768, 1440]) {
  test(`dictionary at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('link', { name: 'Dictionary' }).click();
    await expect(page).toHaveURL(/\/dictionary$/);
    await page.evaluate(() => document.fonts.ready);

    const rows = page.locator('[data-entry]');
    const all = await rows.count();
    expect(all).toBeGreaterThan(90);
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await overflow()).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `tmp/screenshots/dictionary-${width}.png`, animations: 'disabled' });

    // Man and woman see different words
    await page.getByRole('button', { name: 'Woman', exact: true }).click();
    await expect(page.locator('[data-entry="sala"]')).toHaveCount(0);
    await expect(page.locator('[data-entry="dewar"]')).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-entry="sala"]')).toHaveCount(0);

    // Search, empty state, clear
    const search = page.getByRole('searchbox', { name: 'Search' });
    await search.fill('zzz');
    await expect(rows).toHaveCount(0);
    await page.getByRole('button', { name: 'Clear search' }).click();
    await search.fill('phupu');
    await expect(page.locator('[data-entry="phupu"]')).toBeVisible();
    expect(await overflow()).toBeLessThanOrEqual(0);

    // A row opens the word in the builder, and Back returns
    await page.locator('[data-entry="phupu"] a').click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('फुपू');
    await page.goBack();
    await expect(page.getByRole('searchbox', { name: 'Search' })).toBeVisible();

    // Switching to Man and opening Mother-in-law opens सासू (never a broken link)
    await page.getByRole('button', { name: 'Man', exact: true }).click();
    await search.fill('mother-in-law');
    await page.locator('[data-entry="sasu"] a').click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.getByTestId('result-devanagari')).toHaveText('सासू');

    // Clicking the Saino brand mark starts over: no chain, and neither man nor woman
    await page.getByRole('link', { name: 'Saino home' }).click();
    await expect(page.getByRole('heading', { name: 'What do I call them?' })).toBeVisible();
    await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
    await expect(page.getByTestId('you')).toHaveAttribute('data-speaker', 'both');
    await expect(page.locator('.segment-btn[aria-pressed="true"]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test(`chains longer than 4 steps at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/?me=m&c=buba.shrimati.bahini.chhori');
    await page.locator('button[data-step="chhori"]').click();
    await page.locator('button[data-step="shriman"]').click();
    await page.getByRole('button', { name: 'Older', exact: true }).click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('भिनाजु');
    await expect(page.getByTestId('callback-devanagari')).toHaveText('साला');
    await page.locator('button[data-step="shriman"]').click();
    await page.locator('button[data-step="chhora"]').dblclick();
    await page.locator('button[data-step="bahini"]').dblclick();
    await page.locator('button[data-step="shriman"]').click();
    await expect(page.locator('button[data-step="shriman"]')).toContainText('Last step');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `tmp/screenshots/long-chain-${width}.png`, fullPage: true, animations: 'disabled' });
  });
}

test('a search is in the address, so Back and shared links return to it', async ({ page }) => {
  await page.goto('/dictionary');
  await page.getByRole('searchbox', { name: 'Search' }).fill('vauju');
  await expect(page).toHaveURL(/\/dictionary\?q=vauju$/);
  await page.locator('[data-entry="bhauju"] a').click();
  await expect(page.getByTestId('result-devanagari')).toHaveText('भाउजू');
  await page.goBack();
  await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('vauju');
  await expect(page.locator('[data-entry]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Woman', exact: true }).click();
  await expect(page).toHaveURL(/\/dictionary\?me=f&q=vauju$/);
});

test('a picked man or woman can be cleared, and a neutral row does not pick one', async ({ page }) => {
  await page.goto('/dictionary');
  const all = await page.locator('[data-entry]').count();
  await page.getByRole('button', { name: 'Man', exact: true }).click();
  expect(await page.locator('[data-entry]').count()).toBeLessThan(all);
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.locator('[data-entry]')).toHaveCount(all);
  await page.locator('[data-entry="ama"] a').click();
  await expect(page).toHaveURL(/\/\?c=ama$/);
});
