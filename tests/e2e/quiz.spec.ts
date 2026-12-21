import { expect, test, type Page } from '@playwright/test';
import { buildQuiz } from '../../src/quiz/quiz.ts';

const CODE = '00040a0e0g0k0l0z1311';

async function play(page: Page, speaker: 'm' | 'f', wrong: number) {
  await page.getByRole('button', { name: speaker === 'm' ? 'I’m a man' : 'I’m a woman' }).click();
  for (const [i, question] of buildQuiz(CODE, speaker).entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(question.prompt);
    const pick =
      i < wrong
        ? question.options.find((o) => o.devanagari !== question.answer.devanagari)!
        : question.answer;
    await page.locator('.quiz-option', { hasText: pick.devanagari }).first().click();
    await expect(page.locator('.quiz-option[data-state="right"]')).toContainText(
      question.answer.devanagari
    );
    await page.getByRole('button', { name: i === 9 ? 'See my score' : 'Next question' }).click();
  }
}

for (const width of [360, 768, 1440]) {
  test(`quiz and challenge link at ${width}px`, async ({ page, context }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    // Use the copy path, not the system share sheet.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: undefined });
    });
    await page.setViewportSize({ width, height: 800 });
    const noOverflow = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
      ).toBeLessThanOrEqual(0);
    const shot = (name: string) =>
      page.screenshot({
        path: `tmp/screenshots/quiz-${name}-${width}.png`,
        fullPage: true,
        animations: 'disabled'
      });

    await page.goto('/');
    await page.getByRole('link', { name: 'Quiz' }).click();
    await expect(page).toHaveURL(/\/quiz$/);
    await expect(page.getByRole('button', { name: 'I’m a man' })).toBeVisible();
    await noOverflow();
    await shot('start');

    // A man gets 7 and challenges a friend
    await page.goto(`/quiz?q=${CODE}&s=5`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Your friend got 5 out of 10');
    await play(page, 'm', 3);
    await expect(page.getByTestId('quiz-score')).toHaveText('7/10');
    await expect(page.getByText('You win! Your friend got 5.')).toBeVisible();
    await expect(page.locator('.quiz-missed li')).toHaveCount(3);
    await noOverflow();
    await shot('result');
    await page.getByRole('button', { name: 'Challenge a friend' }).click();
    await expect(page.getByText('Link copied')).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('7/10');
    expect(copied).toContain('/quiz?q=');
    expect(copied).not.toContain('.html');

    // The friend is a woman: same questions, her own answers
    await page.goto(copied.match(/http\S+/)![0]);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Your friend got 7 out of 10');
    await play(page, 'f', 4);
    await expect(page.getByText('Your friend wins with 7.')).toBeVisible();

    // New quiz drops the old challenge
    await page.getByRole('button', { name: 'Play a new quiz' }).click();
    await expect(page.getByText('Question 1 of 10')).toBeVisible();
    await expect(page).toHaveURL(/\/quiz$/);

    // Tapping Quiz again starts over
    await page.getByRole('link', { name: 'Quiz', exact: true }).click();
    await expect(page.getByRole('button', { name: 'I’m a man' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('quiz by keyboard, legacy .html redirect, and a broken challenge link', async ({ page }) => {
  await page.goto('/quiz.html?q=nope&s=3');
  await expect(page).toHaveURL(/\/quiz\?q=nope&s=3$/);
  await expect(page.getByRole('alert')).toContainText('link is broken');

  await page.getByRole('button', { name: 'I’m a woman' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Question 1 of 10')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Next question' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
});

test('a question fits on a phone, and answering does not move it', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`/quiz?q=${CODE}&s=5`);
  await page.getByRole('button', { name: 'I’m a man' }).click();
  for (const [i, question] of buildQuiz(CODE, 'm').entries()) {
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText(question.prompt);
    await expect(heading).toBeInViewport({ ratio: 1 });
    const options = page.locator('.quiz-option');
    for (let n = 0; n < 4; n++) await expect(options.nth(n)).toBeInViewport({ ratio: 1 });
    const before = await options.first().boundingBox();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);

    await options.first().click();
    const next = page.getByRole('button', { name: i === 9 ? 'See my score' : 'Next question' });
    await expect(next).toBeInViewport({ ratio: 1 });
    expect((await options.first().boundingBox())!.y).toBe(before!.y);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await next.click();
  }
});

test('a refresh keeps the quiz going, and Back from a missed word returns to the score', async ({ page }) => {
  await page.goto(`/quiz?q=${CODE}&s=5`);
  await page.getByRole('button', { name: 'I’m a man' }).click();
  await page.locator('.quiz-option').first().click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.reload();
  await expect(page.getByText('Question 2 of 10')).toBeVisible();

  await page.goto('/quiz');
  await page.goto(`/quiz?q=${CODE}&s=5`);
  await play(page, 'm', 3);
  await page.locator('.quiz-missed a').first().click();
  await expect(page.getByTestId('result-devanagari')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('quiz-score')).toHaveText('7/10');

  await page.getByRole('link', { name: 'Builder' }).click();
  await page.getByRole('link', { name: 'Quiz' }).click();
  await expect(page.getByRole('button', { name: 'I’m a man' })).toBeVisible();
});
