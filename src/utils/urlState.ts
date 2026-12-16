import {
  isStepId,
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

export function parseUrlState(search: string): AppUrlState {
  const params = new URLSearchParams(search);

  const meRaw = params.get('me');
  const speaker: SpeakerGender | null = meRaw === 'm' || meRaw === 'f' ? meRaw : null;

  const chainRaw = params.get('c') ?? '';
  const chain: StepId[] = chainRaw
    .split('.')
    .filter((token): token is StepId => token.length > 0 && isStepId(token))
    .slice(0, MAX_UI_STEPS);

  const answers: DisambiguationAnswers = {};
  const age = params.get('age');
  if (age === 'older' || age === 'younger') {
    answers.relativeAge = age;
  }
  const who = params.get('who');
  if (who === 'self' || who === 'older' || who === 'younger') {
    answers.selfOrSibling = who;
  }
  const branch = params.get('branch');
  if (branch === 'same' || branch === 'older' || branch === 'younger') {
    answers.parentBranch = branch;
  }

  return { speaker, chain, answers };
}

export function serializeUrlState(state: AppUrlState): string {
  const params = new URLSearchParams();
  if (state.speaker) {
    params.set('me', state.speaker);
  }
  if (state.chain.length > 0) {
    params.set('c', state.chain.join('.'));
  }
  if (state.answers.relativeAge) {
    params.set('age', state.answers.relativeAge);
  }
  if (state.answers.selfOrSibling) {
    params.set('who', state.answers.selfOrSibling);
  }
  if (state.answers.parentBranch) {
    params.set('branch', state.answers.parentBranch);
  }
  const encoded = params.toString();
  return encoded ? `?${encoded}` : '';
}
