import type { SpeakerGender, StepDef, StepId } from './types.ts';

export const STEP_LIST: readonly StepDef[] = [
  { id: 'buba', devanagari: 'बुबा', roman: 'buba', english: 'Father', gender: 'm', group: 'parents' },
  { id: 'ama', devanagari: 'आमा', roman: 'ama', english: 'Mother', gender: 'f', group: 'parents' },
  { id: 'dai', devanagari: 'दाइ', roman: 'dai', english: 'Elder brother', gender: 'm', group: 'siblings' },
  { id: 'bhai', devanagari: 'भाइ', roman: 'bhai', english: 'Younger brother', gender: 'm', group: 'siblings' },
  { id: 'didi', devanagari: 'दिदी', roman: 'didi', english: 'Elder sister', gender: 'f', group: 'siblings' },
  { id: 'bahini', devanagari: 'बहिनी', roman: 'bahini', english: 'Younger sister', gender: 'f', group: 'siblings' },
  { id: 'shriman', devanagari: 'श्रीमान्', roman: 'shriman', english: 'Husband', gender: 'm', group: 'spouse' },
  { id: 'shrimati', devanagari: 'श्रीमती', roman: 'shrimati', english: 'Wife', gender: 'f', group: 'spouse' },
  { id: 'chhora', devanagari: 'छोरा', roman: 'chhora', english: 'Son', gender: 'm', group: 'children' },
  { id: 'chhori', devanagari: 'छोरी', roman: 'chhori', english: 'Daughter', gender: 'f', group: 'children' }
] as const;

export const STEPS_BY_ID: Record<StepId, StepDef> = Object.fromEntries(
  STEP_LIST.map((step) => [step.id, step])
) as Record<StepId, StepDef>;

export const MAX_UI_STEPS = 8;

export function isStepId(value: string): value is StepId {
  return Object.hasOwn(STEPS_BY_ID, value);
}

export function getCurrentNodeGender(
  chain: readonly StepId[],
  speaker: SpeakerGender | null
): SpeakerGender | null {
  if (chain.length === 0) {
    return speaker;
  }
  return STEPS_BY_ID[chain[chain.length - 1]].gender;
}

/**
 * Returns only the next steps that make sense from the current point in the chain.
 * - Enforces gender-matched spouse (husband only for female node, wife only for male node).
 * - Blocks immediate spouse bounce-back (shriman -> shrimati or shrimati -> shriman).
 * - When speaker gender is not yet chosen at step 0, omits spouse buttons until speaker is chosen.
 */
export function getAvailableNextSteps(
  chain: readonly StepId[],
  speaker: SpeakerGender | null
): StepDef[] {
  if (chain.length >= MAX_UI_STEPS) {
    return [];
  }

  const currentGender = getCurrentNodeGender(chain, speaker);
  const lastStep = chain.length > 0 ? chain[chain.length - 1] : null;

  return STEP_LIST.filter((step) => {
    if (step.id === 'shriman') {
      if (currentGender !== 'f') return false;
      if (lastStep === 'shrimati') return false;
    }
    if (step.id === 'shrimati') {
      if (currentGender !== 'm') return false;
      if (lastStep === 'shriman') return false;
    }
    return true;
  });
}

/**
 * Validates that every step in a chain is legally reachable from step 0 for the given speaker.
 */
export function isValidChainForSpeaker(
  chain: readonly StepId[],
  speaker: SpeakerGender | null
): boolean {
  if (chain.length > MAX_UI_STEPS) return false;
  for (let i = 0; i < chain.length; i++) {
    const prefix = chain.slice(0, i);
    const allowed = getAvailableNextSteps(prefix, speaker);
    if (!allowed.some((s) => s.id === chain[i])) {
      return false;
    }
  }
  return true;
}

export function formatChainNepali(chain: readonly StepId[]): string {
  return chain.map((id) => STEPS_BY_ID[id].devanagari).join(' → ');
}

export function formatChainRoman(chain: readonly StepId[]): string {
  return chain.map((id) => STEPS_BY_ID[id].roman).join(' → ');
}

/** Plain English for a chain, e.g. "mother’s elder sister’s husband". */
export function describeChainEnglish(chain: readonly StepId[]): string {
  return chain.map((id) => STEPS_BY_ID[id].english.toLowerCase()).join('’s ');
}

/**
 * Keeps a chain valid when the speaker toggles between man and woman.
 * Only step 0 can be a gender-specific spouse step (shriman / shrimati).
 */
export function adaptChainForSpeaker(
  chain: readonly StepId[],
  newSpeaker: SpeakerGender
): StepId[] {
  if (chain.length === 0) return [];
  const next = [...chain];
  if (newSpeaker === 'm' && next[0] === 'shriman') {
    next[0] = 'shrimati';
  } else if (newSpeaker === 'f' && next[0] === 'shrimati') {
    next[0] = 'shriman';
  }
  return next;
}
