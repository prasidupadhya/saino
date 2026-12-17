import { describe, expect, it } from 'vitest';
import {
  buildQuiz,
  challengeSearch,
  newQuizCode,
  parseChallenge,
  QUIZ_LENGTH
} from '../../src/quiz/quiz.ts';

const ALL_CODES = Array.from({ length: 300 }, () => newQuizCode());
const FIRST_TEN = '00010203040506070809';

describe('quiz', () => {
  it('asks ten different questions with one right answer among four', () => {
    for (const code of ALL_CODES) {
      for (const speaker of ['m', 'f'] as const) {
        const quiz = buildQuiz(code, speaker);
        expect(quiz).toHaveLength(QUIZ_LENGTH);
        expect(new Set(quiz.map((q) => q.prompt)).size).toBe(QUIZ_LENGTH);
        for (const q of quiz) {
          const words = q.options.map((o) => o.devanagari);
          expect(new Set(words).size, q.prompt).toBe(4);
          expect(words.filter((w) => w === q.answer.devanagari), q.prompt).toHaveLength(1);
        }
      }
    }
  });

  it('changes the answer for a man and a woman', () => {
    const [man] = buildQuiz(FIRST_TEN, 'm');
    const [woman] = buildQuiz(FIRST_TEN, 'f');
    expect(man.prompt).toBe('What do you call your elder sister’s son?');
    expect(woman.prompt).toBe(man.prompt);
    expect(man.answer.roman).toBe('bhanja');
    expect(woman.answer.roman).toBe('chhora');
    expect(man.options.map((o) => o.roman)).toContain('chhora');
    expect(woman.options.map((o) => o.roman)).toContain('bhanja');
  });

  it('never offers a word that some sources accept as a wrong answer', () => {
    for (const code of ALL_CODES) {
      for (const q of buildQuiz(code, 'f')) {
        if (q.answer.roman === 'bhada') expect(q.options.map((o) => o.roman)).not.toContain('bhatija');
        if (q.answer.roman === 'bhadai') expect(q.options.map((o) => o.roman)).not.toContain('bhatiji');
      }
    }
  });

  it('gives a friend the same questions and options', () => {
    const { challenge } = parseChallenge(challengeSearch({ code: FIRST_TEN, score: 7 }));
    expect(challenge).toEqual({ code: FIRST_TEN, score: 7 });
    expect(buildQuiz(challenge!.code, 'm')).toEqual(buildQuiz(FIRST_TEN, 'm'));
  });

  it('rejects broken links', () => {
    expect(parseChallenge('')).toEqual({ challenge: null, broken: false });
    for (const bad of [
      '?q=zz&s=3',
      `?q=${FIRST_TEN}`,
      `?q=${FIRST_TEN}&s=11`,
      `?q=${FIRST_TEN}&s=-1`,
      '?q=00000000000000000000&s=3',
      '?q=zzzzzzzzzzzzzzzzzzzz&s=3',
      '?s=3'
    ]) {
      expect(parseChallenge(bad), bad).toEqual({ challenge: null, broken: true });
    }
  });
});
