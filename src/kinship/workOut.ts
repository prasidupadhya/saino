import { findTerm } from './lookup.ts';
import type { Link } from './simplify.ts';
import { STEPS } from './steps.ts';
import type { Gender, StepId, Term } from './types.ts';

/** Why a relation nobody lists takes the word of one that is listed. */
export type Rule =
  | 'cousin'
  | 'spouse-side'
  | 'sibling-in-law'
  | 'child-in-law'
  | 'two-families'
  | 'elders-siblings'
  | 'siblings-grandchildren'
  | 'younger-spouse'
  | 'far-away';

export interface WorkedOut {
  links: Link[];
  rule: Rule;
}

const LETTER = { parent: 'P', sibling: 'S', child: 'C', spouse: 'X' } as const;

/** Joins neighbouring links into one step that stands for all of them. */
function merge(links: readonly Link[], from: number, to: number, ...steps: StepId[]): Link[] {
  const joined = links.slice(from, to);
  const { position } = joined.at(-1)!;
  const path = joined.flatMap((link) => link.path);
  const size = joined.reduce((sum, link) => sum + link.size, 0);
  return [
    ...links.slice(0, from),
    // The first step carries the whole path, so nothing is said twice.
    ...steps.map((step, i) => ({ step, position, path: i === 0 ? path : [], size: i === 0 ? size : 0 })),
    ...links.slice(to)
  ];
}

/**
 * Turns a chain with no word of its own into the nearest relation that has one. Cousins and loops
 * are already gone, and so is a husband or wife at the start. What is left is always one of these
 * shapes, and every rule makes the chain shorter or gives it a word, so no chain is left over.
 */
export function workOut(links: readonly Link[]): WorkedOut {
  const shape = links.map(({ step }) => LETTER[STEPS[step].group]).join('');
  const last = links.length;
  const { gender } = STEPS[links.at(-1)!.step];
  const isMan = gender === 'm';

  // Two families joined by a marriage: a child's, nephew's or grandchild's in-laws.
  if (/^S?C+XP+(SX?)?$/.test(shape)) {
    const parent = isMan ? 'buba' : 'ama';
    return { links: merge(links, 0, last, 'chhora', 'shrimati', parent), rule: 'two-families' };
  }
  // A brother's or sister's in-laws stand where that brother's or sister's own family would.
  // Brothers and sisters first, so the answer is the same from both ends of the chain.
  const between = shape.search(/SXS/);
  const inLaw = between === -1 ? shape.search(/SXP/) : between;
  if (inLaw !== -1) {
    return {
      links: merge(links, inLaw, inLaw + 3, links[inLaw + 2]!.step),
      rule: 'sibling-in-law'
    };
  }
  // A daughter-in-law's brother is one of the children too.
  const childInLaw = shape.search(/CXS/);
  if (childInLaw !== -1) {
    const child = STEPS[links[childInLaw + 2]!.step].gender === 'm' ? 'chhora' : 'chhori';
    return { links: merge(links, childInLaw, childInLaw + 3, child), rule: 'child-in-law' };
  }
  if (/^P+SX?$/.test(shape)) {
    const from = shape.indexOf('S') - 1;
    return {
      links: merge(links, from, last, isMan ? 'buba' : 'ama'),
      rule: 'elders-siblings'
    };
  }
  if (/^SC+X?$/.test(shape)) {
    return { links: merge(links, 0, 2, links[1]!.step), rule: 'siblings-grandchildren' };
  }
  if (/^C+X$/.test(shape)) {
    const [child, spouse]: StepId[] = isMan ? ['chhori', 'shriman'] : ['chhora', 'shrimati'];
    return { links: merge(links, 0, last, child, spouse), rule: 'younger-spouse' };
  }
  // Six or more parents or children in a row, where one word covers everyone further on.
  return { links: merge(links, 0, 2, links[1]!.step), rule: 'far-away' };
}

/** "Your brother's wife's father" in Nepali, starting from the longest part that has its own word. */
export function phraseFor(path: readonly StepId[], speaker: Gender | null): Pick<Term, 'devanagari' | 'roman'> {
  let words: { devanagari: string; roman: string } = STEPS[path[0]!];
  let used = 1;
  for (let length = path.length - 1; length > 1; length--) {
    const part = path.slice(0, length);
    const man = findTerm(part, speaker ?? 'm');
    if (man && !man.reviewStatus && man === findTerm(part, speaker ?? 'f')) {
      words = man;
      used = length;
      break;
    }
  }
  let { devanagari, roman } = words;
  for (const id of path.slice(used)) {
    const step = STEPS[id];
    // Without the joiner, a word that ends in a silent letter would run into the next one.
    if (devanagari.endsWith('्')) devanagari += '\u200c';
    devanagari += `${step.gender === 'm' ? 'को' : 'की'} ${step.devanagari}`;
    roman += `${step.gender === 'm' ? 'ko' : 'ki'} ${step.roman}`;
  }
  return { devanagari, roman };
}
