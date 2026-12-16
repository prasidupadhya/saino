import {
  isStepId,
  isValidChainForSpeaker,
  MAX_UI_STEPS,
  type DisambiguationAnswers,
  type SpeakerGender,
  type StepId
} from '../kinship/index.ts';

export interface AppUrlState {
  speaker: SpeakerGender | null;
  chain: StepId[];
  answers: DisambiguationAnswers;
}

export interface ParsedUrlResult {
  state: AppUrlState;
  linkError: string | null;
}

const VALID_ANSWER_VALUES = new Set(['older', 'younger', 'self', 'same']);
const VALID_ANSWER_KINDS = new Set(['relativeAge', 'selfOrSibling', 'parentBranch']);

function parseAnswersParam(raw: string, chainLength: number): DisambiguationAnswers {
  const answers: DisambiguationAnswers = {};
  for (const entry of raw.split(',')) {
    const parts = entry.split(':');
    if (parts.length !== 3) continue;
    const [kind, posStr, val] = parts;
    const pos = Number(posStr);
    if (
      VALID_ANSWER_KINDS.has(kind) &&
      Number.isInteger(pos) &&
      pos >= 0 &&
      pos < chainLength &&
      VALID_ANSWER_VALUES.has(val)
    ) {
      answers[`${kind}:${pos}`] = val;
    }
  }
  return answers;
}

export function parseUrlState(search: string): ParsedUrlResult {
  const params = new URLSearchParams(search);

  const meRaw = params.get('me');
  let speaker: SpeakerGender | null = null;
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
    if (tokens.length > MAX_UI_STEPS) {
      return {
        state: { speaker, chain: [], answers: {} },
        linkError: `This link has more than ${MAX_UI_STEPS} steps and could not be opened.`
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

    if (!isValidChainForSpeaker(chain, speaker)) {
      return {
        state: { speaker, chain: [], answers: {} },
        linkError: 'This link contains a step that does not match the chain or speaker.'
      };
    }
  }

  let answers: DisambiguationAnswers = {};
  const packed = params.get('a');
  if (packed && chain.length > 0) {
    answers = parseAnswersParam(packed, chain.length);
  } else if (chain.length > 0) {
    // Support short human-readable legacy params (?age=older, ?who=older, ?branch=older)
    const lastPos = chain.length - 1;
    const age = params.get('age');
    if (age === 'older' || age === 'younger') {
      answers[`relativeAge:${lastPos}`] = age;
    }
    const who = params.get('who');
    if (who === 'self' || who === 'older' || who === 'younger') {
      answers[`selfOrSibling:${Math.min(1, lastPos)}`] = who;
    }
    const branch = params.get('branch');
    if (branch === 'same' || branch === 'older' || branch === 'younger') {
      answers[`parentBranch:${lastPos}`] = branch;
    }
  }

  return {
    state: { speaker, chain, answers },
    linkError: null
  };
}

export function serializeUrlState(state: AppUrlState): string {
  const params = new URLSearchParams();
  if (state.speaker) {
    params.set('me', state.speaker);
  }
  if (state.chain.length > 0) {
    params.set('c', state.chain.join('.'));
  }

  const answerEntries = Object.entries(state.answers)
    .filter(([key, val]) => {
      const [kind, posStr] = key.split(':');
      const pos = Number(posStr);
      return (
        VALID_ANSWER_KINDS.has(kind) &&
        Number.isInteger(pos) &&
        pos >= 0 &&
        pos < state.chain.length &&
        VALID_ANSWER_VALUES.has(val)
      );
    })
    .sort(([a], [b]) => a.localeCompare(b));

  if (answerEntries.length > 0) {
    params.set(
      'a',
      answerEntries.map(([key, val]) => `${key}:${val}`).join(',')
    );
  }

  const encoded = params.toString();
  return encoded ? `?${encoded}` : '';
}

/**
 * Keeps only answers whose original chain index still exists within nextLength.
 */
export function pruneAnswersForLength(
  answers: DisambiguationAnswers,
  nextLength: number
): DisambiguationAnswers {
  const kept: DisambiguationAnswers = {};
  for (const [key, val] of Object.entries(answers)) {
    const pos = Number(key.split(':')[1]);
    if (Number.isInteger(pos) && pos >= 0 && pos < nextLength) {
      kept[key] = val;
    }
  }
  return kept;
}

/**
 * Keeps speaker-independent answers when switching speaker (dropping only selfOrSibling,
 * whose validity depends on the speaker's gender).
 */
export function pruneAnswersForSpeakerChange(
  answers: DisambiguationAnswers,
  hadSpouseStep0Flipped: boolean
): DisambiguationAnswers {
  if (hadSpouseStep0Flipped) return {};
  const kept: DisambiguationAnswers = {};
  for (const [key, val] of Object.entries(answers)) {
    if (!key.startsWith('selfOrSibling:')) {
      kept[key] = val;
    }
  }
  return kept;
}
