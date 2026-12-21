import { describe, expect, it } from 'vitest';
import {
  buildQuiz,
  challengeSearch,
  decodeQuizCode,
  newQuizCode,
  parseChallenge,
  QUIZ_LENGTH,
  QUIZ_POOL,
  QUIZ_POOL_SIZE
} from '../../src/quiz/quiz.ts';

const ALL_CODES = Array.from({ length: 120 }, () => newQuizCode());
const FIRST_TEN = '00010203040506070809';

describe('quiz', () => {
  it('draws 10 questions from a pool of 200+ unique relations', () => {
    expect(QUIZ_POOL_SIZE).toBeGreaterThanOrEqual(200);
  });

  it('keeps the first 263 questions in place, because shared links store their positions', () => {
    const first = QUIZ_POOL.slice(0, 263).map((item) => JSON.stringify(item)).join('\n');
    let hash = 0;
    for (const char of first) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
    expect(hash).toBe(3274326475);
  });

  it('asks for the formal word when people say another one face to face', () => {
    const prompts = QUIZ_POOL.flatMap((_, i) => {
      const at = (n: number) => ((i + n) % QUIZ_POOL_SIZE).toString(36).padStart(2, '0');
      const [first] = buildQuiz(Array.from({ length: QUIZ_LENGTH }, (_, n) => at(n)).join(''), 'f');
      return first!.answer.roman === 'dewar' || first!.answer.roman === 'sasu' ? [first!.prompt] : [];
    });
    expect(prompts).toContain('What is the formal word for your husband’s younger brother?');
    for (const prompt of prompts) expect(prompt).toMatch(/formal word/);
  });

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

  it('avoids repeating questions across 10 consecutive rounds when recent indices are passed', () => {
    const seen = new Set<number>();
    for (let round = 0; round < 10; round++) {
      const code = newQuizCode(Math.random, [...seen]);
      const idxs = decodeQuizCode(code)!;
      for (const idx of idxs) {
        expect(seen.has(idx)).toBe(false);
        seen.add(idx);
      }
    }
    expect(seen.size).toBe(100);
  });

  it('changes the answer for a man and a woman', () => {
    const [man] = buildQuiz(FIRST_TEN, 'm');
    const [woman] = buildQuiz(FIRST_TEN, 'f');
    expect(man!.prompt).toBe('What do you call your elder sister’s son?');
    expect(woman!.prompt).toBe(man!.prompt);
    expect(man!.answer.roman).toBe('bhanja');
    expect(woman!.answer.roman).toBe('chhora');
    expect(man!.options.map((o) => o.roman)).toContain('chhora');
    expect(woman!.options.map((o) => o.roman)).toContain('bhanja');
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

  it('never repeats an answer within a round, for a man or a woman', () => {
    for (let i = 0; i < 100; i++) {
      const code = newQuizCode();
      for (const speaker of ['m', 'f'] as const) {
        const answers = buildQuiz(code, speaker).map((q) => q.answer.devanagari);
        expect(new Set(answers).size, `${code} ${speaker}`).toBe(10);
      }
    }
  });

  it('knows how old the relative is when the answer is what they call you', () => {
    const questions = QUIZ_POOL.map((_, i) => i).flatMap((i) => {
      const rest = [...QUIZ_POOL.keys()].filter((n) => n !== i).slice(0, 9);
      return buildQuiz([i, ...rest].map((n) => n.toString(36).padStart(2, '0')).join(''), 'm')[0]!;
    });
    const older = questions.filter((q) => /daughter \(older than you\) call you/.test(q.prompt));
    expect(older.length).toBeGreaterThan(0);
    for (const q of older) expect(q.relative).toBe('didi');
  });

  it('never marks bhatija wrong where a source accepts it', () => {
    // Pool places 0 to 3 are the sister's children
    for (const q of buildQuiz('00010203040506070809', 'f').slice(0, 4)) {
      for (const option of q.options) expect(option.devanagari).not.toMatch(/^भतिज/);
    }
  });
});
