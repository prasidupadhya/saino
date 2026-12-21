import { expect, test, type Page } from '@playwright/test';
import { buildQuiz } from '../../src/quiz/quiz.ts';

/** Counts the notes the page starts. */
async function countNotes(page: Page) {
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    const counter = window as unknown as { notes: number };
    counter.notes = 0;
    OscillatorNode.prototype.start = function (when) {
      counter.notes += 1;
      start.call(this, when);
    };
  });
  return () =>
    page.evaluate(() => {
      const counter = window as unknown as { notes: number };
      const { notes } = counter;
      counter.notes = 0;
      return notes;
    });
}

test('taps make sound, opening a link does not, and the off switch is remembered', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const notes = await countNotes(page);

  await page.goto('/?me=m&c=ama');
  await expect(page.getByTestId('result-devanagari')).toBeVisible();
  expect(await notes()).toBe(0);

  // Going inside ama is one tap, then didi shows a new word
  await page.locator('[data-step="ama"]').click();
  expect(await notes()).toBe(1);
  await page.locator('[data-step="didi"]').click();
  await expect(page.getByTestId('result-roman')).toHaveText('thuliama');
  expect(await notes()).toBeGreaterThan(1);

  await page.goBack();
  await expect(page.getByTestId('result-roman')).toHaveText('ama');
  expect(await notes()).toBe(0);

  const toggle = page.getByRole('button', { name: 'Sound' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[data-step="ama"]').click();
  await page.locator('[data-step="didi"]').click();
  await expect(page.getByTestId('result-roman')).toHaveText('thuliama');
  expect(await notes()).toBe(0);
  await toggle.click();
  expect(await notes()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('a right answer sounds different from a wrong one', async ({ page }) => {
  const notes = await countNotes(page);
  const code = '00040a0e0g0k0l0z1311';
  const [first, second] = buildQuiz(code, 'm');
  await page.goto(`/quiz?q=${code}&s=5`);
  await page.getByRole('button', { name: 'I’m a man' }).click();
  await notes();
  await page.locator('.quiz-option', { hasText: first!.answer.devanagari }).first().click();
  const right = await notes();
  await page.getByRole('button', { name: 'Next question' }).click();
  await notes();
  const bad = second!.options.find((o) => o.devanagari !== second!.answer.devanagari)!;
  await page.locator('.quiz-option', { hasText: bad.devanagari }).first().click();
  const wrong = await notes();
  expect(wrong).toBeGreaterThan(1);
  expect(right).toBeGreaterThan(wrong);
});

test('fast taps on the menu each make a sound, scheduled a moment ahead so none is cut off', async ({
  page
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as { late: number; starts: number };
    w.late = 0;
    w.starts = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when = 0) {
      w.starts += 1;
      if (when < this.context.currentTime) w.late += 1;
      start.call(this, when);
    };
  });
  await page.goto('/');
  const order = ['Dictionary', 'Quiz', 'Builder', 'Dictionary', 'Builder', 'Quiz'];
  for (const name of order) await page.locator('.site-nav a', { hasText: name }).click({ delay: 0 });
  const { late, starts } = await page.evaluate(() => {
    const w = window as unknown as { late: number; starts: number };
    return { late: w.late, starts: w.starts };
  });
  // A tap is one note: every menu tap is heard, and none starts in the past.
  expect(starts).toBeGreaterThanOrEqual(order.length);
  expect(late).toBe(0);
});
