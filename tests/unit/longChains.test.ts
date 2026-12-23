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

  // Worked out by hand from the rules in workOut.ts, not from code output.
  it.each<[string, Gender, string, Answer[], string, string]>([
    ['brother’s wife’s father', 'm', 'dai.shrimati.buba', [], 'बुबा', 'छोरा'],
    ['daughter’s husband’s sister', 'f', 'chhori.shriman.didi', [], 'छोरी', 'आमा'],
    ['father’s sister’s husband’s brother', 'm', 'buba.didi.shriman.bhai', [], 'काका', 'भतिजा'],
    ['mother’s brother’s wife’s sister', 'f', 'ama.dai.shrimati.bahini', [], 'सानीआमा', 'छोरी'],
    ['wife’s sister’s husband’s father', 'm', 'shrimati.didi.shriman.buba', [], 'बुबा', 'ज्वाइँ'],
    ['son’s wife’s uncle', 'm', 'chhora.shrimati.buba.dai', [], 'सम्धी', 'सम्धी'],
    ['brother’s son’s wife’s mother', 'f', 'bhai.chhora.shrimati.ama', [], 'सम्धिनी', 'सम्धिनी'],
    ['great-grandfather’s sister', 'm', 'buba.buba.buba.didi', [], 'जिजुआमा', 'पनाति'],
    ['great-grandson’s wife', 'f', 'chhora.chhora.chhora.shrimati', [], 'बुहारी', 'जिजुआमा'],
    ['sister’s great-granddaughter', 'm', 'didi.chhori.chhora.chhori', [], 'पनातिनी', 'जिजुबुबा'],
    ['cousin’s wife’s brother', 'm', 'ama.bhai.chhora.shrimati.dai', [], 'सोल्टी', 'सोल्टी']
  ])('gives %s a word when no source lists one', (_label, speaker, chain, picks, word, back) => {
    const result = answerAll(chain.split('.') as StepId[], speaker, picks);
    if (result.kind !== 'resolved' || result.callback.kind !== 'resolved') throw new Error(result.kind);
    expect([result.term.devanagari, result.callback.term.devanagari]).toEqual([word, back]);
    // It has to say so, name the relation exactly, and claim no source.
    expect(result.term).toMatchObject({ reviewStatus: 'inferred', sources: [] });
    expect(result.term.reviewNote).toBeTruthy();
    expect(result.term.description?.devanagari).toMatch(/(को|की) /);
  });

  it('says ancestor and descendant past the last title', () => {
    for (const [step, word] of [['buba', 'पुर्खा'], ['chhora', 'सन्तान']] as const) {
      const result = resolveRelation(Array<StepId>(8).fill(step), 'm');
      expect(result.kind === 'resolved' && result.term.devanagari).toBe(word);
    }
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
      expect(['resolved', 'self'], chain.join('.')).toContain(result.kind);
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
