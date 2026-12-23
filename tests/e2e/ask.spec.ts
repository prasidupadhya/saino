import { expect, test, type Page } from '@playwright/test';

const answers = (page: Page) => page.locator('.ask-turn .ask-card');

async function ask(page: Page, question: string) {
  await page.getByLabel('Who are they to you?').fill(question);
  await page.getByLabel('Who are they to you?').press('Enter');
}

for (const [width, height] of [[360, 740], [1440, 900]] as const) {
  test(`asks in plain words and opens the answer in the builder at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await ask(page, 'my mothers elder brothers wife');

    await expect(page).toHaveURL(/\/ask\?q=my\+mothers\+elder\+brothers\+wife$/);
    await expect(answers(page)).toContainText('Your mother’s elder brother’s wife');
    await expect(answers(page).locator('.ask-word')).toHaveText('माइजू maiju');
    await expect(answers(page)).toContainText('They call you भान्जा bhanja if you are a man');

    // The next question is about the same person, and the link still works on its own.
    await page.getByRole('button', { name: 'What does she call me?' }).click();
    await expect(answers(page)).toHaveCount(2);
    await expect(page).toHaveURL(/q=What\+does\+my\+mother/);
    await expect(answers(page).last()).toBeInViewport();
    await page.reload();
    await expect(answers(page)).toHaveCount(1);
    await expect(answers(page)).toContainText('भान्जी');

    await page.goto('/ask?q=my+uncle');
    await page.getByRole('link', { name: /काका kaka/ }).click();
    await expect(page.getByTestId('result-devanagari')).toHaveText('काका');
    await page.goBack();
    await expect(answers(page).getByRole('link')).toHaveCount(5);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sideways).toBeLessThanOrEqual(0);
  });
}

test('answers change with Man and Woman, and Ask in the menu starts over', async ({ page }) => {
  await page.goto('/ask?q=my+sister’s+son');
  await expect(answers(page).locator('.ask-word')).toHaveCount(2);
  await page.getByRole('button', { name: 'Woman', exact: true }).click();
  await expect(answers(page).locator('.ask-word')).toHaveText('छोरा chhora');
  await page.getByRole('link', { name: 'Ask', exact: true }).click();
  await expect(answers(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/ask\?me=f$/);
});

for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1440, 900]] as const) {
  test(`the box stays put while the talk grows at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/ask');
    const top = () => page.locator('.ask-form').evaluate((form) => Math.round(form.getBoundingClientRect().top));
    const before = await top();
    for (const question of ['hello', 'uncle', 'my father’s uncle', 'my friend’s mother']) {
      await ask(page, question);
      await expect(page.locator('.ask-dots')).toHaveCount(0);
      expect(await top()).toBe(before);
      await expect(page.locator('.ask-you').last()).toBeInViewport();
    }
    const spare = await page.evaluate(() => {
      const { scrollHeight, scrollWidth } = document.documentElement;
      return [scrollHeight - window.innerHeight, scrollWidth - window.innerWidth];
    });
    expect(spare).toEqual([0, 0]);
  });
}

test('hello is met with a namaste, after a moment of thinking', async ({ page }) => {
  await page.goto('/ask');
  await ask(page, 'hello');
  await expect(page.locator('.ask-dots')).toBeVisible();
  await expect(answers(page)).toContainText('नमस्ते!');
  await expect(page.locator('.ask-turn .mascot[data-mood="namaste"]')).toHaveCount(2);
  await expect(page.locator('[data-typing]')).toHaveCount(0);
});

test('says what it did not understand instead of guessing', async ({ page }) => {
  await page.goto('/ask');
  await ask(page, 'my dog’s mother');
  await expect(answers(page)).toContainText('I don’t know “dog”');
});

test('the dictionary answers a described relative too', async ({ page }) => {
  await page.goto('/dictionary');
  await page.getByLabel('Search', { exact: true }).fill('my mothers elder brothers wife');
  await expect(page.locator('.dictionary-ask')).toContainText('माइजू');
  await page.getByLabel('Search', { exact: true }).fill('mother in law');
  await expect(page.locator('.dictionary-ask')).toHaveCount(0);
  await expect(page.locator('.glossary-row').first()).toContainText('सासू');
});
