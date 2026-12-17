import { makeQuestionKey } from './reduce.ts';
import { describeChainEnglish, STEPS_BY_ID } from './steps.ts';
import type {
  DisambiguationAnswers,
  DisambiguationQuestion,
  StepId,
  TermEntry
} from './types.ts';

/** A step in a reduced chain, plus the original chain index it came from. */
export interface ChainLink {
  step: StepId;
  position: number;
  /** The real steps behind this link: several when a cousin was replaced by a sibling. */
  path: readonly StepId[];
}

type CollapseResult =
  | { kind: 'question'; question: DisambiguationQuestion }
  | { kind: 'collapsed'; question: DisambiguationQuestion; links: ChainLink[] };

const PARENTS = new Set<StepId>(['buba', 'ama']);
const CHILDREN = new Set<StepId>(['chhora', 'chhori']);
const BROTHERS = new Set<StepId>(['dai', 'bhai']);
const SISTERS = new Set<StepId>(['didi', 'bahini']);

function describeLinks(links: readonly ChainLink[]): string {
  return describeChainEnglish(links.flatMap((l) => l.path));
}

/** Number of steps that make up a cousin starting at `start`, or 0 if there is none. */
function cousinLengthAt(steps: readonly StepId[], start: number): number {
  const [a, b, c, d] = steps.slice(start, start + 4);
  if (!PARENTS.has(a)) return 0;

  const bIsSibling = BROTHERS.has(b) || SISTERS.has(b);
  if (bIsSibling && CHILDREN.has(c)) return 3;

  // The parent's opposite-gender sibling, reached through a grandparent or another sibling.
  if ((PARENTS.has(b) || bIsSibling) && CHILDREN.has(d)) {
    if (a === 'ama' && (BROTHERS.has(c) || (PARENTS.has(b) && c === 'chhora'))) return 4;
    if (a === 'buba' && (SISTERS.has(c) || (PARENTS.has(b) && c === 'chhori'))) return 4;
  }
  return 0;
}

/**
 * Nepalgo: "Cousins use the same term as your siblings." Replaces the first cousin in the chain
 * with a brother or sister, asking for the cousin's age when it is not known yet.
 */
export function collapseCousin(
  links: readonly ChainLink[],
  answers: DisambiguationAnswers
): CollapseResult | null {
  const steps = links.map((l) => l.step);
  const start = steps.findIndex((_, i) => cousinLengthAt(steps, i) > 0);
  if (start === -1) return null;

  const end = start + cousinLengthAt(steps, start);
  const { step: child, position } = links[end - 1];
  const comparedTo = start === 0 ? 'you' : `your ${describeLinks(links.slice(0, start))}`;
  const question: DisambiguationQuestion = {
    key: makeQuestionKey('relativeAge', position),
    id: 'relativeAge',
    position,
    prompt: `Is your ${describeLinks(links.slice(0, end))} older or younger than ${comparedTo}?`,
    options: [
      { value: 'older', label: 'Older' },
      { value: 'younger', label: 'Younger' }
    ]
  };

  const age = answers[question.key];
  if (age !== 'older' && age !== 'younger') return { kind: 'question', question };

  const isMale = STEPS_BY_ID[child].gender === 'm';
  const sibling: StepId =
    age === 'older' ? (isMale ? 'dai' : 'didi') : isMale ? 'bhai' : 'bahini';
  return {
    kind: 'collapsed',
    question,
    links: [
      ...links.slice(0, start),
      { step: sibling, position, path: links.slice(start, end).flatMap((l) => l.path) },
      ...links.slice(end)
    ]
  };
}

/**
 * The cousin rule is already one inference, so never stack it on a word that is itself
 * inferred or weakly sourced.
 */
export function isSafeCousinBase(term: TermEntry): boolean {
  return (
    term.reviewStatus !== 'inferred' &&
    term.reviewStatus !== 'single-source' &&
    term.id !== 'amaju_husband'
  );
}

/** Rewrites a term's label, reason and review note for a relative reached through a cousin. */
export function makeViaCousinTerm(
  base: TermEntry,
  fullChain: readonly StepId[]
): TermEntry {
  const label = describeChainEnglish(fullChain);
  const baseLabel = base.relationLabel.replace(/\s*\(.*\)$/, '');
  const isCousin = base.id.startsWith('cousin_');
  return {
    ...base,
    relationLabel: label.charAt(0).toUpperCase() + label.slice(1),
    // "Uncle's son" would misdescribe a more distant cousin, so leave the description out.
    descriptionDevanagari: isCousin ? undefined : base.descriptionDevanagari,
    descriptionRoman: isCousin ? undefined : base.descriptionRoman,
    reason: isCousin
      ? `Nepali treats cousins like brothers and sisters, even distant ones, so you call this person ${base.roman}.`
      : `Nepali treats cousins like brothers and sisters, so this person takes the same word as your ${baseLabel.charAt(0).toLowerCase()}${baseLabel.slice(1)}: ${base.roman}.`,
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: [
      'Worked out from the rule that cousins use sibling words (Nepalgo, Bamsawali), not listed directly in our references.',
      base.reviewNote
    ]
      .filter(Boolean)
      .join(' ')
  };
}
