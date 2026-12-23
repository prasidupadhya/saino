import { siblingStep } from './cousins.ts';
import { findTerm } from './lookup.ts';
import { describeChain, genderAt, STEPS } from './steps.ts';
import type { Answers, Gender, PersonQuestion, Question, StepId } from './types.ts';

/** One step of a chain, with the place it came from and the steps it stands for. */
export interface Link {
  step: StepId;
  position: number;
  path: readonly StepId[];
  /** How many people along the simplified chain this link crosses. */
  size: number;
}

export const stepsOf = (links: readonly Link[]): StepId[] => links.map((link) => link.step);
export const pathOf = (links: readonly Link[]): StepId[] => links.flatMap((link) => link.path);

const group = (step: StepId) => STEPS[step].group;
const isElder = (step: StepId) => step === 'dai' || step === 'didi';

/**
 * Shortens two neighbouring steps when that is always right.
 * `from` is the gender of the person the pair starts at. Returns null when there is nothing to do.
 */
function shorten(a: StepId, b: StepId, from: Gender | null): StepId[] | 'ask-speaker' | null {
  const pair = `${group(a)}-${group(b)}`;
  switch (pair) {
    case 'parent-spouse':
      return [b === 'shriman' ? 'buba' : 'ama'];
    case 'spouse-spouse':
      return [];
    case 'sibling-parent':
    case 'spouse-child': // Saino assumes a couple's children are from that marriage
      return [b];
    case 'child-sibling':
      return [STEPS[b].gender === 'm' ? 'chhora' : 'chhori'];
    case 'child-parent':
      if (from === null) return 'ask-speaker';
      if (STEPS[b].gender === from) return [];
      return [from === 'm' ? 'shrimati' : 'shriman'];
    case 'sibling-sibling':
      return isElder(a) === isElder(b) ? [b] : null;
    default:
      return null;
  }
}

/** "Father's son" and "elder brother's younger brother" may be the person you started from. */
function mayLoopBack(a: StepId, b: StepId): boolean {
  return (
    (group(a) === 'parent' && group(b) === 'child') ||
    (group(a) === 'sibling' && group(b) === 'sibling')
  );
}

function askWho(
  before: StepId[],
  speaker: Gender | null,
  gender: Gender,
  position: number
): PersonQuestion {
  const from = genderAt(before, speaker);
  const sibling = gender === 'm' ? 'brother' : 'sister';
  const person = before.length === 0 ? 'you' : `your ${describeChain(before)}`;
  const hint = (chain: StepId[]) => {
    if (speaker) return findTerm(chain, speaker)?.devanagari;
    const m = findTerm(chain, 'm');
    const f = findTerm(chain, 'f');
    return m && m === f ? m.devanagari : undefined;
  };
  const ages = (['older', 'younger'] as const).map((value) => ({
    value,
    label: value === 'older' ? `Elder ${sibling}` : `Younger ${sibling}`,
    nepaliHint: hint([...before, siblingStep(gender, value)])
  }));

  if (from !== gender) {
    const compared = before.length === 0 ? 'you' : from === 'm' ? 'him' : 'her';
    const whose = before.length === 0 ? 'this' : `${person}’s`;
    return {
      kind: 'person',
      position,
      prompt: `Is ${whose} ${sibling} older or younger than ${compared}?`,
      options: ages
    };
  }
  return {
    kind: 'person',
    position,
    prompt: `Is this ${person}, or ${before.length === 0 ? 'your' : from === 'm' ? 'his' : 'her'} ${sibling}?`,
    options: [
      {
        value: 'same',
        label: before.length === 0 ? 'Me' : person.replace('your', 'Your'),
        nepaliHint: before.length === 0 ? undefined : hint(before)
      },
      ...ages
    ]
  };
}

export type Simplified =
  | { kind: 'question'; question: Question }
  | { kind: 'done'; links: Link[]; answered: PersonQuestion[] };

/** Takes every loop and detour out of a chain, asking when a step could mean two people. */
export function simplify(
  chain: readonly StepId[],
  speaker: Gender | null,
  answers: Answers
): Simplified {
  let links: Link[] = chain.map((step, position) => ({ step, position, path: [step], size: 1 }));
  const answered: PersonQuestion[] = [];

  // Every pass makes the chain shorter, so this always ends.
  for (;;) {
    const pairs = links.slice(1).map((b, i) => ({ i, a: links[i]!, b }));
    const replace = (i: number, steps: StepId[], path?: readonly StepId[]) => {
      const { position } = links[i + 1]!;
      const next = steps.map((step) => ({ step, position, path: path ?? [step], size: 1 }));
      links = [...links.slice(0, i), ...next, ...links.slice(i + 2)];
    };

    const short = pairs
      .map(({ i, a, b }) => ({
        i,
        steps: shorten(a.step, b.step, genderAt(stepsOf(links.slice(0, i)), speaker))
      }))
      .find(({ steps }) => steps !== null);
    if (short?.steps === 'ask-speaker') {
      return {
        kind: 'question',
        question: {
          kind: 'speaker',
          prompt: 'Are you a man or a woman?',
          detail: 'This decides whether your child’s parent is you or your spouse.'
        }
      };
    }
    if (short?.steps) {
      replace(short.i, short.steps);
      continue;
    }

    const loop = pairs.find(({ a, b }) => mayLoopBack(a.step, b.step));
    if (!loop) return { kind: 'done', links, answered };
    const { i, a, b } = loop;
    if (speaker === null && i === 0) {
      return {
        kind: 'question',
        question: {
          kind: 'speaker',
          prompt: 'Are you a man or a woman?',
          detail: 'This tells us whether the chain could come back to you.'
        }
      };
    }

    const { gender } = STEPS[b.step];
    const question = askWho(stepsOf(links.slice(0, i)), speaker, gender, b.position);
    const answer = answers[b.position];
    if (!question.options.some((option) => option.value === answer) || answer === undefined) {
      return { kind: 'question', question };
    }
    answered.push(question);
    // The label keeps the steps as tapped, so it never claims an age nobody gave.
    if (answer === 'same') replace(i, []);
    else replace(i, [siblingStep(gender, answer)], [...a.path, ...b.path]);
  }
}
