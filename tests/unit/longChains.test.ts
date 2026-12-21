import { describe, expect, it } from 'vitest';
import {
  canAddStep,
  MAX_STEPS,
  resolveRelation,
  STEPS,
  type Answer,
  type Gender,
  type Result,
  type StepId
} from '../../src/kinship/index.ts';

function answerAll(chain: StepId[], speaker: Gender, picks: Answer[]) {
  const answers: Record<number, Answer> = {};
  let result: Result = resolveRelation(chain, speaker);
  for (const pick of picks) {
    if (result.kind !== 'question' || result.question.kind !== 'person') break;
    answers[result.question.position] = pick;
    result = resolveRelation(chain, speaker, answers);
  }
  return result;
}

// Nepalgo: "Cousins use the same term as your siblings." Expected words follow by hand from that
// rule plus the sibling words in the sources, not from code output.
const CASES: [string, Gender, string, Answer[], string, string][] = [
  ['elder cousin sister’s husband', 'm', 'buba.shrimati.bahini.chhori.shriman', ['older'], 'भिनाजु', 'साला'],
  ['younger cousin sister’s husband', 'm', 'buba.shrimati.bahini.chhori.shriman', ['younger'], 'बहिनीज्वाइँ', 'जेठान'],
  ['elder cousin brother’s wife', 'f', 'ama.bhai.chhora.shrimati', ['older'], 'भाउजू', 'नन्द'],
  ['cousin sister’s son, man', 'm', 'ama.bhai.chhori.chhora', [], 'भान्जा', 'मामा'],
  ['cousin brother’s son, woman', 'f', 'ama.bhai.chhora.chhora', [], 'भदा', 'फुपू'],
  ['father’s elder cousin brother’s wife', 'm', 'buba.buba.bhai.chhora.shrimati', ['older'], 'ठूलीआमा', 'भतिजा'],
  ['father’s cousin sister', 'f', 'buba.buba.bhai.chhori', [], 'फुपू', 'भदै'],
  ['mother’s cousin brother’s wife', 'm', 'ama.ama.didi.chhora.shrimati', [], 'माइजू', 'भान्जा'],
  ['second cousin', 'm', 'buba.buba.bhai.chhora.chhora', ['older'], 'दाइ', 'भाइ'],
  ['wife’s elder cousin brother', 'm', 'shrimati.ama.bhai.chhora', ['older'], 'जेठान', 'बहिनीज्वाइँ'],
  ['long loop back to mother’s elder sister’s husband', 'f', 'dai.bahini.ama.didi.chhora.buba', ['same'], 'ठूलोबुबा', 'छोरी']
];

const STEP_IDS = Object.keys(STEPS) as StepId[];

describe('chains longer than 4 steps and cousins inside a chain', () => {
  it.each(CASES)('%s', (_label, speaker, chain, picks, word, back) => {
    const result = answerAll(chain.split('.') as StepId[], speaker, picks);
    expect(result.kind).toBe('resolved');
    if (result.kind !== 'resolved' || result.callback.kind !== 'resolved') throw new Error();
    expect(result.term.devanagari).toBe(word);
    expect(result.callback.term.devanagari).toBe(back);
  });

  it('marks words from the cousin rule as inferred', () => {
    const result = resolveRelation(['ama', 'bhai', 'chhori', 'chhora'], 'm');
    expect(result.kind === 'resolved' && result.term.reviewStatus).toBe('inferred');
  });

  it('does not stack the cousin rule on weak words', () => {
    // No source names the sixth generation down
    expect(resolveRelation(Array<StepId>(6).fill('chhora'), 'm').kind).toBe('uncovered');
    expect(resolveRelation(['dai', 'shrimati', 'ama', 'didi', 'chhora'], 'f').kind).toBe('uncovered');
  });

  it('never asks a question when no answer leads to a word', () => {
    expect(resolveRelation(['buba', 'chhori', 'chhora', 'chhora'], 'm').kind).toBe('uncovered');
  });

  it.each<Gender>(['m', 'f'])('sampled 5 to 8 step chains are always safe, speaker=%s', (speaker) => {
    let seed = 7;
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    for (let i = 0; i < 6000; i++) {
      const chain: StepId[] = [];
      const length = 5 + (i % (MAX_STEPS - 4));
      while (chain.length < length) {
        const options = STEP_IDS.filter((s) => canAddStep(chain, s, speaker));
        chain.push(options[random(options.length)]!);
      }
      const answers: Record<number, Answer> = {};
      let result = resolveRelation(chain, speaker);
      for (let asked = 0; result.kind === 'question'; asked++) {
        expect(asked, chain.join('.')).toBeLessThan(6);
        if (result.question.kind !== 'person') break;
        const { position, options } = result.question;
        expect(answers[position], `asked twice: ${chain.join('.')}`).toBeUndefined();
        answers[position] = options[random(options.length)]!.value;
        result = resolveRelation(chain, speaker, answers);
      }
      if (result.kind === 'resolved') {
        expect(result.callback.kind, chain.join('.')).toBe('resolved');
        expect(result.term.reason).not.toMatch(/undefined|_/);
      }
    }
  });

  it('asks about a sister once when her age changes nothing', () => {
    const result = resolveRelation(['dai', 'shrimati', 'buba', 'chhori'], 'm');
    if (result.kind !== 'question' || result.question.kind !== 'person') throw new Error(result.kind);
    expect(result.question.options.map((o) => o.label)).toEqual(['Your elder brother’s wife', 'A sister']);
  });
});
