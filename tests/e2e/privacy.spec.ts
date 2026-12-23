import { expect, test } from '@playwright/test';

test('nothing typed ever leaves the browser', async ({ page, baseURL }) => {
  const asked: string[] = [];
  const problems: string[] = [];
  page.on('request', (request) => asked.push(`${request.method()} ${request.url()} ${request.postData() ?? ''}`));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));

  await page.goto('/');
  await page.getByLabel('Who are they to you?').fill('my secretuncle ko chhora');
  await page.getByLabel('Who are they to you?').press('Enter');
  await expect(page.locator('.ask-turn .ask-card')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.ask-turn .ask-card')).toHaveCount(1);
  await page.goto('/dictionary');
  await page.getByLabel('Search', { exact: true }).fill('secretuncle');
  await expect(page).toHaveURL(/#q=secretuncle$/);
  await page.reload();
  await expect(page.getByLabel('Search', { exact: true })).toHaveValue('secretuncle');
  for (const path of ['/quiz', '/sources']) await page.goto(path);

  expect(asked.length).toBeGreaterThan(5);
  expect(asked.filter((line) => line.includes('secretuncle'))).toEqual([]);
  expect(asked.filter((line) => !line.startsWith(`GET ${baseURL}/`) && !line.startsWith('GET data:'))).toEqual([]);
  expect(problems).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
});

test('the browser refuses to send data or run foreign scripts', async ({ page }) => {
  for (const path of ['/', '/ask', '/dictionary', '/quiz', '/sources']) {
    await page.goto(path);
    const refused = await page.evaluate(async () => {
      const sent = await fetch('/favicon.svg').then(() => true, () => false);
      const script = document.createElement('script');
      script.textContent = 'window.wasRun = true';
      document.head.append(script);
      return { sent, wasRun: 'wasRun' in window };
    });
    expect(refused, path).toEqual({ sent: false, wasRun: false });
  }
});

test('an old ?q= link still works, and its words move behind the #', async ({ page }) => {
  await page.goto('/ask?me=m&q=my+uncle');
  await expect(page.locator('.ask-you')).toContainText('my uncle');
  await expect(page).toHaveURL(/\/ask\?me=m#q=my\+uncle$/);
});
