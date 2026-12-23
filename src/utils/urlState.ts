import {
  isStepId,
  isValidChain,
  MAX_STEPS,
  type Answer,
  type Answers,
  type Gender,
  type StepId
} from '../kinship/index.ts';

export interface AppUrlState {
  speaker: Gender | null;
  chain: StepId[];
  answers: Answers;
}

export interface ParsedUrlResult {
  state: AppUrlState;
  linkError: string | null;
}

function normalizeAnswer(raw: string | null): Answer | null {
  if (raw === 'older' || raw === 'younger' || raw === 'same') return raw;
  if (raw === 'self') return 'same';
  return null;
}

function parseAnswersParam(raw: string, chainLength: number): Record<number, Answer> {
  const answers: Record<number, Answer> = {};
  for (const entry of raw.split(',')) {
    const parts = entry.split(':');
    // Accept both compact "2:older" and legacy "relativeAge:2:older"
    const posStr = parts.length === 2 ? parts[0] : parts.length === 3 ? parts[1] : null;
    const valRaw = parts.length === 2 ? parts[1] : parts.length === 3 ? parts[2] : null;
    if (posStr === null || valRaw === null) continue;
    const pos = Number(posStr);
    const val = normalizeAnswer(valRaw);
    if (Number.isInteger(pos) && pos >= 0 && pos < chainLength && val !== null) {
      answers[pos] = val;
    }
  }
  return answers;
}

export function parseUrlState(search: string): ParsedUrlResult {
  const params = new URLSearchParams(search);

  const meRaw = params.get('me');
  let speaker: Gender | null = null;
  if (meRaw !== null) {
    if (meRaw === 'm' || meRaw === 'f') {
      speaker = meRaw;
    } else {
      return {
        state: { speaker: null, chain: [], answers: {} },
        linkError: 'This link had an unrecognized speaker setting and could not be opened.'
      };
    }
  }

  const chainRaw = params.get('c');
  const chain: StepId[] = [];
  if (chainRaw !== null && chainRaw.length > 0) {
    const tokens = chainRaw.split('.');
    if (tokens.length > MAX_STEPS) {
      return {
        state: { speaker, chain: [], answers: {} },
        linkError: `This link has more than ${MAX_STEPS} steps and could not be opened.`
      };
    }
    for (const token of tokens) {
      if (!isStepId(token)) {
        return {
          state: { speaker, chain: [], answers: {} },
          linkError: 'This link had an unrecognized relation step and could not be opened.'
        };
      }
      chain.push(token);
    }

    if (!isValidChain(chain, speaker)) {
      return {
        state: { speaker, chain: [], answers: {} },
        linkError: 'This link contains a step that does not match the chain or speaker.'
      };
    }
  }

  let answers: Record<number, Answer> = {};
  const packed = params.get('a');
  if (packed && chain.length > 0) {
    answers = parseAnswersParam(packed, chain.length);
  } else if (chain.length > 0) {
    const lastPos = chain.length - 1;
    const age = normalizeAnswer(params.get('age'));
    if (age && age !== 'same') answers[lastPos] = age;
    const who = normalizeAnswer(params.get('who'));
    if (who) answers[Math.min(1, lastPos)] = who;
    const branch = normalizeAnswer(params.get('branch'));
    if (branch) answers[lastPos] = branch;
  }

  return {
    state: { speaker, chain, answers },
    linkError: null
  };
}

export function serializeUrlState(state: AppUrlState): string {
  const params = new URLSearchParams();
  if (state.speaker) params.set('me', state.speaker);
  if (state.chain.length > 0) params.set('c', state.chain.join('.'));

  const entries = Object.entries(state.answers)
    .map(([posStr, val]) => [Number(posStr), val] as const)
    .filter(([pos, val]) => Number.isInteger(pos) && pos >= 0 && pos < state.chain.length && normalizeAnswer(val) !== null)
    .sort(([a], [b]) => a - b);

  if (entries.length > 0) {
    params.set('a', entries.map(([pos, val]) => `${pos}:${val}`).join(','));
  }

  const encoded = params.toString();
  return encoded ? `?${encoded}` : '';
}

/** The address of a search or a question, with who is asking. */
export function askSearch(speaker: Gender | null, query: string): string {
  const params = new URLSearchParams(serializeUrlState({ speaker, chain: [], answers: {} }));
  if (query !== '') params.set('q', query);
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** Keeps only answers whose step still exists within nextLength. */
export function pruneAnswersForLength(answers: Answers, nextLength: number): Answers {
  const kept: Record<number, Answer> = {};
  for (const [posStr, val] of Object.entries(answers)) {
    const pos = Number(posStr);
    if (Number.isInteger(pos) && pos >= 0 && pos < nextLength) {
      kept[pos] = val;
    }
  }
  return kept;
}

/** Keeps speaker-independent answers when switching speaker; clears "same" at root since self depends on gender. */
export function pruneAnswersForSpeakerChange(
  answers: Answers,
  hadSpouseStep0Flipped: boolean
): Answers {
  if (hadSpouseStep0Flipped) return {};
  const kept: Record<number, Answer> = {};
  for (const [posStr, val] of Object.entries(answers)) {
    const pos = Number(posStr);
    if (val === 'same' && pos <= 1) continue;
    kept[pos] = val;
  }
  return kept;
}
