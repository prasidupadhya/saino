import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR = 'tmp/screenshots';

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
}

async function assertNoOverlapInSelectors(page: Page, selectors: string[]) {
  const boxes = [];
  for (const sel of selectors) {
    const loc = page.locator(sel);
    const count = await loc.count();
    for (let i = 0; i < count; i++) {
      const box = await loc.nth(i).boundingBox();
      if (box && box.width > 0 && box.height > 0) {
        boxes.push({ sel, i, ...box });
      }
    }
  }
  for (let a = 0; a < boxes.length; a++) {
    for (let b = a + 1; b < boxes.length; b++) {
      const r1 = boxes[a];
      const r2 = boxes[b];
      const overlapX = Math.min(r1.x + r1.width, r2.x + r2.width) - Math.max(r1.x, r2.x);
      const overlapY = Math.min(r1.y + r1.height, r2.y + r2.height) - Math.max(r1.y, r2.y);
      expect(
        overlapX > 1 && overlapY > 1,
        `Overlap detected between ${r1.sel}[${r1.i}] and ${r2.sel}[${r2.i}]`
      ).toBe(false);
    }
  }
}

const VIEWPORTS = [
  { name: '360', width: 360, height: 800 },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 }
] as const;

for (const vp of VIEWPORTS) {
  test(`full builder flow and layout checks at ${vp.name}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);

    await assertNoHorizontalOverflow(page);
    await assertNoOverlapInSelectors(page, ['.brand-mark', '.speaker-bar']);

    // Verify first relative button is well above the fold even at 360x800
    const firstStepBox = await page.locator('button[data-step="buba"]').boundingBox();
    expect(firstStepBox).toBeTruthy();
    expect(firstStepBox!.y).toBeLessThan(350);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/empty-${vp.name}.png`,
      fullPage: true,
      animations: 'disabled'
    });

    // Measure header height before & after picking speaker (0px layout jump!)
    const headerBefore = await page.locator('.site-header').boundingBox();
    const gridBefore = await page.locator('.workspace-grid').boundingBox();

    await page.getByRole('button', { name: 'Man', exact: true }).click();

    const headerAfter = await page.locator('.site-header').boundingBox();
    const gridAfter = await page.locator('.workspace-grid').boundingBox();
    expect(headerAfter?.height).toBe(headerBefore?.height);
    expect(gridAfter?.y).toBe(gridBefore?.y);

    // Build ama -> didi -> shriman
    await page.locator('button[data-step="ama"]').click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('आमा');

    await page.locator('button[data-step="didi"]').click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलीआमा');

    await page.locator('button[data-step="shriman"]').click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलोबुबा');
    await expect(page.getByTestId('result-roman')).toHaveText('thulobuba');
    await expect(page.getByTestId('callback-devanagari')).toHaveText('छोरा');
    await expect(page.getByTestId('callback-box')).toContainText('You are their wife’s sister’s son');
    // Both forward and inferred call-back notices are shown honestly
    await expect(page.locator('.review-flag')).toHaveCount(2);

    await assertNoHorizontalOverflow(page);
    await assertNoOverlapInSelectors(page, ['.word-stack', '.share-btn']);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/ama-didi-shriman-${vp.name}.png`,
      fullPage: true,
      animations: 'disabled'
    });

    // Switch speaker to Woman -> callback updates to छोरी with zero header jump
    await page.getByRole('button', { name: 'Woman', exact: true }).click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलोबुबा');
    await expect(page.getByTestId('callback-devanagari')).toHaveText('छोरी');
    const headerAfterSwitch = await page.locator('.site-header').boundingBox();
    expect(headerAfterSwitch?.height).toBe(headerBefore?.height);

    // Reload preserves exact state
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलोबुबा');
    await expect(page.getByTestId('callback-devanagari')).toHaveText('छोरी');

    // Undo one step -> returns to ठूलीआमा
    await page.getByRole('button', { name: 'Undo last step' }).click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलीआमा');

    // Browser Back returns to ठूलोबुबा
    await page.goBack();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलोबुबा');

    // Start over resets chain cleanly
    await page.getByRole('button', { name: 'Start over' }).click();
    await expect(page.getByRole('heading', { name: 'Build a Nepali family relation' })).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
}

test('shared links, bad-link safety, answer persistence, speaker traps, and keyboard focus', async ({
  page
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.setViewportSize({ width: 360, height: 800 });

  // 1. Bad prototype link does not crash the app
  await page.goto('/?c=constructor');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('alert')).toContainText('could not be opened');
  await expect(page.locator('button[data-step="ama"]')).toBeVisible();

  // 2. Impossible speaker/spouse link is rejected cleanly
  await page.goto('/?me=m&c=shriman.dai');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('alert')).toContainText('does not match');

  // 3. Cousin link without speaker: answer age, then pick Man -> age answer is NOT wiped!
  await page.goto('/?c=ama.bhai.chhora');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /Older than me/ }).click();
  await expect(page.getByTestId('result-devanagari')).toHaveText('दाइ');
  await page.getByRole('button', { name: 'I am a Man' }).click();
  await expect(page.getByTestId('result-devanagari')).toHaveText('दाइ');
  await expect(page.getByTestId('callback-devanagari')).toHaveText('भाइ');
  await assertNoHorizontalOverflow(page);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/cousin-360.png`,
    fullPage: true,
    animations: 'disabled'
  });

  // 4. Open shared link for disputed word (wife's elder sister)
  await page.goto('/?me=m&c=shrimati.didi');
  await page.waitForLoadState('networkidle');
  await expect(page.getByTestId('result-devanagari')).toHaveText('जेठीसासू');
  await expect(page.locator('.review-flag').first()).toContainText('Sources disagree');
  await expect(page.getByTestId('callback-devanagari')).toHaveText('ज्वाइँ');
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/disputed-conjunct-360.png`,
    fullPage: true,
    animations: 'disabled'
  });

  // 5. Check speaker switch trap: didi -> chhora (भान्जा for man, छोरा for woman)
  await page.goto('/?me=m&c=didi.chhora');
  await page.waitForLoadState('networkidle');
  await expect(page.getByTestId('result-devanagari')).toHaveText('भान्जा');
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/bhanja-360.png`,
    fullPage: true,
    animations: 'disabled'
  });

  await page.getByRole('button', { name: 'Woman', exact: true }).click();
  await expect(page.getByTestId('result-devanagari')).toHaveText('छोरा');
  await expect(page.getByTestId('callback-devanagari')).toHaveText('सानीआमा');

  // 6. Keyboard-only navigation & focus preservation on answering a question
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/?me=m&c=ama.bhai.chhora');
  await page.waitForLoadState('networkidle');

  const olderBtn = page.getByRole('button', { name: /Older than me/ });
  await olderBtn.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('result-devanagari')).toHaveText('दाइ');
  // Focus moved cleanly to the result heading instead of dropping to body
  const activeTestId = await page.evaluate(() =>
    document.activeElement?.getAttribute('data-testid')
  );
  expect(activeTestId).toBe('result-devanagari');

  // Keyboard flow from scratch: focus Man -> Enter -> Tab to ama -> Space -> Undo
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const manBtn = page.getByRole('button', { name: 'Man', exact: true });
  await manBtn.focus();
  await page.keyboard.press('Enter');
  await expect(manBtn).toHaveAttribute('aria-pressed', 'true');

  let foundAma = false;
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    const stepAttr = await page.evaluate(() => document.activeElement?.getAttribute('data-step'));
    if (stepAttr === 'ama') {
      foundAma = true;
      await page.keyboard.press('Space');
      break;
    }
  }
  expect(foundAma).toBe(true);
  await expect(page.getByTestId('result-devanagari')).toHaveText('आमा');

  const undoBtn = page.getByRole('button', { name: 'Undo last step' });
  await undoBtn.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Build a Nepali family relation' })).toBeVisible();

  expect(errors).toEqual([]);
});
