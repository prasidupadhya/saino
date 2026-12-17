import type { Gender, StepId } from './types.ts';

type StepGroup = 'parent' | 'sibling' | 'spouse' | 'child';

export interface Step {
  id: StepId;
  devanagari: string;
  roman: string;
  english: string;
  gender: Gender;
  group: StepGroup;
}

export const STEPS: Record<StepId, Step> = {
  buba: { id: 'buba', devanagari: 'बुबा', roman: 'buba', english: 'Father', gender: 'm', group: 'parent' },
  ama: { id: 'ama', devanagari: 'आमा', roman: 'ama', english: 'Mother', gender: 'f', group: 'parent' },
  dai: { id: 'dai', devanagari: 'दाइ', roman: 'dai', english: 'Elder brother', gender: 'm', group: 'sibling' },
  bhai: { id: 'bhai', devanagari: 'भाइ', roman: 'bhai', english: 'Younger brother', gender: 'm', group: 'sibling' },
  didi: { id: 'didi', devanagari: 'दिदी', roman: 'didi', english: 'Elder sister', gender: 'f', group: 'sibling' },
  bahini: { id: 'bahini', devanagari: 'बहिनी', roman: 'bahini', english: 'Younger sister', gender: 'f', group: 'sibling' },
  shriman: { id: 'shriman', devanagari: 'श्रीमान्', roman: 'shriman', english: 'Husband', gender: 'm', group: 'spouse' },
  shrimati: { id: 'shrimati', devanagari: 'श्रीमती', roman: 'shrimati', english: 'Wife', gender: 'f', group: 'spouse' },
  chhora: { id: 'chhora', devanagari: 'छोरा', roman: 'chhora', english: 'Son', gender: 'm', group: 'child' },
  chhori: { id: 'chhori', devanagari: 'छोरी', roman: 'chhori', english: 'Daughter', gender: 'f', group: 'child' }
};

export const MAX_STEPS = 8;

export function isStepId(value: string): value is StepId {
  return Object.hasOwn(STEPS, value);
}

/** Gender of the person at the end of the chain. An empty chain ends at the speaker. */
export function genderAt<G extends Gender | null>(chain: readonly StepId[], speaker: G): Gender | G {
  const last = chain.at(-1);
  return last ? STEPS[last].gender : speaker;
}

/** Husbands follow women, wives follow men, and a spouse's spouse would only go straight back. */
export function canAddStep(chain: readonly StepId[], step: StepId, speaker: Gender | null): boolean {
  if (chain.length >= MAX_STEPS) return false;
  if (STEPS[step].group !== 'spouse') return true;
  const last = chain.at(-1);
  if (last && STEPS[last].group === 'spouse') return false;
  return genderAt(chain, speaker) === (step === 'shriman' ? 'f' : 'm');
}

export function isValidChain(chain: readonly StepId[], speaker: Gender | null): boolean {
  return chain.every((step, i) => canAddStep(chain.slice(0, i), step, speaker));
}

/** "mother’s elder sister’s husband" */
export function describeChain(chain: readonly StepId[]): string {
  return chain.map((id) => STEPS[id].english.toLowerCase()).join('’s ');
}

/** A man's wife becomes a woman's husband when the speaker changes. Only the first step can be one. */
export function adaptChain(chain: readonly StepId[], speaker: Gender): StepId[] {
  const [first, ...rest] = chain;
  if (first === undefined) return [];
  const isSpouse = STEPS[first].group === 'spouse';
  return [isSpouse ? (speaker === 'm' ? 'shrimati' : 'shriman') : first, ...rest];
}

/** The same chain walked from the other end: what the speaker is to the person it leads to. */
export function invertChain(chain: readonly StepId[], speaker: Gender): StepId[] {
  return chain
    .map((step, i): StepId => {
      const isMan = genderAt(chain.slice(0, i), speaker) === 'm';
      switch (step) {
        case 'buba':
        case 'ama':
          return isMan ? 'chhora' : 'chhori';
        case 'chhora':
        case 'chhori':
          return isMan ? 'buba' : 'ama';
        case 'dai':
        case 'didi':
          return isMan ? 'bhai' : 'bahini';
        case 'bhai':
        case 'bahini':
          return isMan ? 'dai' : 'didi';
        case 'shriman':
          return 'shrimati';
        case 'shrimati':
          return 'shriman';
      }
    })
    .reverse();
}
