import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR = 'tmp/screenshots';

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
}

async function assertNoOverlapInSelectors(page: Page, selectors: string[]) {
  // Measure where finite entrance animations end up, without stopping infinite eye blinks.
  await page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
    })
  );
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
    await assertNoOverlapInSelectors(page, ['.brand-mark', '.site-nav', '.speaker-bar']);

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
    await page.locator('button[data-step="ama"]').dblclick();
    await expect(page.getByTestId('result-devanagari')).toHaveText('आमा');

    await page.locator('button[data-step="didi"]').dblclick();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलीआमा');

    await page.locator('button[data-step="shriman"]').click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('ठूलोबुबा');
    await expect(page.getByTestId('result-roman')).toHaveText('thulobuba');
    await expect(page.getByTestId('callback-devanagari')).toHaveText('छोरा');
    await expect(page.getByTestId('callback-box')).toContainText('You are their wife’s sister’s son');
    // The word is settled, but the call-back is our inference and says so
    await expect(page.locator('.review-flag')).toHaveCount(1);
    await expect(page.locator('.review-flag')).toContainText('call-back');
    await expect(page.getByText(/awaiting/i)).toHaveCount(0);

    await assertNoHorizontalOverflow(page);
    await assertNoOverlapInSelectors(page, [
      '.picker',
      '.bubble',
      '.big-word',
      '.word-roman',
      '.word-relation',
      '.share-btn',
      '.chain-trail',
      '.answer-card'
    ]);
    // Right after a tap, the word, the call-back and the next relatives are all on screen
    for (const selector of ['.big-word', '.bubble', 'button[data-step="chhori"]']) {
      await expect(page.locator(selector)).toBeInViewport({ ratio: 1 });
    };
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
    await expect(page.getByRole('heading', { name: 'What do I call them?' })).toBeVisible();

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
  await expect(page.getByRole('alert')).toContainText('link is broken');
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

  // 4. Open shared links for a word sources disagree on, then one they settle
  await page.goto('/?me=f&c=shriman.didi.shriman');
  await expect(page.locator('.review-flag').first()).toContainText('Sources disagree');
  await page.goto('/?me=m&c=shrimati.didi');
  await page.waitForLoadState('networkidle');
  await expect(page.getByTestId('result-devanagari')).toHaveText('जेठीसासू');
  await expect(page.locator('.review-flag')).toHaveCount(0);
  await expect(page.getByTestId('say-line')).toContainText('To their face, say दिदी didi.');
  await expect(page.getByTestId('callback-devanagari')).toHaveText('बहिनीज्वाइँ');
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
  // Undo goes away with the last step, so focus must land on the heading, not be lost
  await expect(page.getByRole('heading', { name: 'What do I call them?' })).toBeFocused();

  // The husband key goes away once inside, so focus moves to the word
  await page.goto('/?me=f');
  await page.locator('button[data-step="shriman"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('button[data-step="shriman"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('result-devanagari')).toBeFocused();

  expect(errors).toEqual([]);
});

test('Man and Woman change who stands on the line, and nothing else moves', async ({ page }) => {
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const you = page.getByTestId('you');
    // How much of each person shows above the line, once settled
    const showing = () =>
      you.evaluate((el) => {
        el.getAnimations({ subtree: true }).forEach((a) => {
          if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
        });
        const line = el.getBoundingClientRect().bottom;
        return ['man', 'woman'].filter(
          (who) => el.querySelector(`[data-who="${who}"] .m-rise`)!.getBoundingClientRect().top < line - 20
        );
      });
    const title = page.getByRole('heading', { level: 1 });

    expect(await showing()).toEqual(['man', 'woman']);
    // Both characters' eyes blink continuously with independent rhythms.
    const blinkIterations = await you.evaluate((el) =>
      [...el.querySelectorAll('.m-eyes')].map((eyes) =>
        eyes.getAnimations().map((a) => a.effect?.getComputedTiming().iterations)
      )
    );
    expect(blinkIterations).toEqual([[Infinity], [Infinity]]);
    await page.evaluate(() =>
      document.getAnimations().forEach((a) => {
        if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
      })
    );
    const top = (await title.boundingBox())!.y;
    await page.getByRole('button', { name: 'Man', exact: true }).click();
    expect(await showing()).toEqual(['man']);
    await expect(you).toContainText('भान्जा');
    await page.getByRole('button', { name: 'Woman', exact: true }).click();
    expect(await showing()).toEqual(['woman']);
    await expect(you).toContainText('छोरा');
    expect((await title.boundingBox())!.y).toBe(top);
  }
});

test('a tap shows the whole answer at once', async ({ page }) => {
  await page.goto('/?me=m&c=buba');
  await page.locator('button[data-step="ama"]').click();
  // The word, the relative and the bubble never wait, and settle fast. Waving may go on longer.
  const waits = await page.evaluate(() =>
    ['.big-word', '.perch .m-rise', '.bubble'].flatMap((selector) =>
      document.querySelector(selector)!.getAnimations().map((a) => a.effect!.getComputedTiming())
    ).map(({ delay, endTime }) => [delay, Number(endTime)])
  );
  for (const [delay, end] of waits) {
    expect(delay).toBe(0);
    expect(end).toBeLessThanOrEqual(200);
  }
});

test('every word fits its poster on a phone, and the relatives never move', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const words = [
    ['ठूलोबुबा', '?me=m&c=ama.didi.shriman'],
    ['श्रीमान्', '?me=f&c=shriman'],
    ['ज्वाइँ', '?me=m&c=chhori.shriman'],
    ['भान्जी', '?me=m&c=didi.chhori'],
    ['कान्छीहजुरआमा', '?me=m&c=buba.buba.bhai.shrimati'],
    ['भदै', '?me=f&c=dai.chhori']
  ];
  const keyTops = new Set<number>();
  for (const [word, search] of words) {
    await page.goto(`/${search}`);
    const heading = page.getByTestId('result-devanagari');
    await expect(heading).toHaveText(word);
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() =>
        heading.evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          return text.left >= 0 && text.right <= document.documentElement.clientWidth;
        })
      )
      .toBe(true);
    keyTops.add((await page.locator('button[data-step="buba"]').boundingBox())!.y);
  }
  expect(keyTops.size).toBe(1);
  expect([...keyTops][0]).toBeLessThan(350);
});

test('only the start page greets with a namaste', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.you .mascot[data-mood="namaste"]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Woman', exact: true }).click();
  await expect(page.locator('.you .mascot[data-mood="namaste"]')).toHaveCount(0);
  await page.goto('/dictionary');
  await expect(page.locator('.mascot[data-mood="namaste"]')).toHaveCount(0);
  await page.goto('/?c=didi.chhora');
  await expect(page.locator('.you')).toBeVisible();
  await expect(page.locator('.mascot[data-mood="namaste"]')).toHaveCount(0);
});

test('one tap looks, a double tap goes inside, and nothing moves under the finger', async ({
  page
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/?me=m');
  await page.evaluate(() => document.fonts.ready);
  const word = page.getByTestId('result-devanagari');
  const key = (step: string) => page.locator(`button[data-step="${step}"]`);
  const top = (await key('bhai').boundingBox())!.y;

  // Looking around swaps the answer. No undo needed.
  for (const [step, text] of [
    ['buba', 'बुबा'],
    ['dai', 'दाइ'],
    ['ama', 'आमा']
  ] as const) {
    await key(step).click();
    await expect(word).toHaveText(text);
    await expect(key(step)).toHaveAttribute('aria-pressed', 'true');
    await expect(key(step)).toContainText('Tap again');
    expect((await key('bhai').boundingBox())!.y).toBeCloseTo(top, 0);
  }
  await expect(page).toHaveURL(/c=ama$/);

  // Already looking at ama, so a double tap here is one tap more than needed
  await key('ama').dblclick();
  await expect(page.locator('.picker-title')).toContainText('Next from आमा');
  await expect(page).toHaveURL(/c=ama$/);
  await key('dai').click();
  await expect(page).toHaveURL(/c=ama\.dai$/);
  await key('bhai').click();
  await expect(page).toHaveURL(/c=ama\.bhai$/);
  await expect(word).toHaveText('मामा');

  // Undo steps back to where the user was: inside ama
  await page.getByRole('button', { name: 'Undo last step' }).click();
  await expect(page.locator('.picker-title')).toContainText('Next from आमा');

  // The eighth relative can be looked at but not gone inside
  await page.goto('/?me=m&c=ama.ama.ama.ama.ama.ama.ama.ama');
  await expect(key('ama')).toContainText('Last step');
  await key('ama').click();
  await expect(page.locator('.picker-title')).toContainText('Next from');
  await key('buba').click();
  await expect(page).toHaveURL(/c=(ama\.){7}buba$/);
});

test('six generations away says what the sources do and do not have', async ({ page }) => {
  await page.goto(`/?me=m&c=${Array(6).fill('chhora').join('.')}`);
  await expect(page.getByTestId('result-roman')).toHaveText('santan');
  await page.locator('.review-flag').first().click();
  await expect(page.locator('.review-flag').first()).toContainText('five generations down');
  await page.goto(`/?me=m&c=${Array(6).fill('buba').join('.')}`);
  await expect(page.getByTestId('result-roman')).toHaveText('purkha');
  await page.goto('/?me=f&c=chhora.chhora.chhora.chhora');
  await expect(page.getByTestId('result-roman')).toHaveText('janati');
  await expect(page.locator('.review-flag').first()).toContainText('Sources disagree');
});

test('a relation no source lists still gets a word, and says it was worked out', async ({ page }) => {
  await page.goto('/?me=m&c=dai.shrimati.buba');
  await expect(page.getByTestId('result-devanagari')).toHaveText('बुबा');
  await expect(page.getByTestId('say-line')).toContainText('भाउजूको बुबा');
  await expect(page.locator('.review-flag').first()).toContainText('We worked this out');
  await expect(page.getByTestId('callback-devanagari')).toHaveText('छोरा');
});

test('relatives look their age', async ({ page }) => {
  for (const [chain, who] of [
    ['bhai', 'bhai'],
    ['ama.bhai', 'mama'],
    ['buba.bhai', 'kaka'],
    ['buba.buba', 'hajurbuba'],
    ['buba.buba.buba', 'jijububa'],
    ['buba.buba.buba.buba', 'baraju'],
    ['ama.ama.ama.ama', 'barajyai']
  ]) {
    await page.goto(`/?me=m&c=${chain}`);
    await expect(page.locator('.poster .mascot')).toHaveAttribute('data-who', who!);
  }
});

test('on a phone the button opens the share sheet with the word', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => void ((window as unknown as { shared: ShareData }).shared = data)
    });
  });
  await page.goto('/?me=m&c=ama.dai');
  await page.getByRole('button', { name: 'Share' }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: ShareData }).shared);
  expect(shared.text).toBe('Mother’s brother in Nepali: मामा (mama)');
  expect(shared.url).toContain('/?me=m&c=ama.dai');
  await page.close();
});

test('a phone on its side shows the keys and the word together', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/?me=m&c=ama.dai');
  await expect(page.getByTestId('result-devanagari')).toBeInViewport({ ratio: 0.9 });
  for (const step of ['buba', 'chhori']) {
    await expect(page.locator(`button[data-step="${step}"]`)).toBeInViewport({ ratio: 0.9 });
  }
});

test('a long explanation never pushes the word off a laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1535, height: 810 });
  await page.goto('/?me=m&c=shrimati.dai.bhai.bahini.chhori.chhora.shrimati.didi');
  await page.getByRole('button', { name: /^Your wife/ }).click();
  const word = page.getByTestId('result-devanagari');
  await expect(word).toHaveText('नातिनी');
  await expect(word).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  await expect(word).toBeInViewport({ ratio: 1 });
});
