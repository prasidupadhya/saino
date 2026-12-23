import { expect, it } from 'vitest';
import { pageOnly } from '../../src/utils/visits.ts';

it('counts the page, never what was typed or looked up', () => {
  const site = 'https://nepalisaino.vercel.app';
  expect(pageOnly(`${site}/ask?me=m#q=my+uncle`)).toBe(`${site}/ask`);
  expect(pageOnly(`${site}/?me=f&c=ama.dai`)).toBe(`${site}/`);
});
