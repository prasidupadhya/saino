import { COUSIN_BRANCHES, makeCousinTerm, siblingStep } from './cousins.ts';
import { isStepId } from './steps.ts';
import { TERMS } from './terms.ts';
import type { Gender, StepId, Term } from './types.ts';

const GROUPS: Record<string, StepId[]> = {
  P: ['buba', 'ama'],
  C: ['chhora', 'chhori'],
  Br: ['dai', 'bhai'],
  Si: ['didi', 'bahini'],
  Sp: ['shriman', 'shrimati']
};

/** Writes out the groups in a term's chains: "P.buba" is "buba.buba" and "ama.buba". */
export function chainsOf(term: Pick<Term, 'chains'>): StepId[][] {
  return term.chains.flatMap((pattern) =>
    pattern.split('.').reduce<StepId[][]>(
      (chains, part) => {
        const steps = GROUPS[part] ?? (isStepId(part) ? [part] : []);
        if (steps.length === 0) throw new Error(`Unknown step "${part}" in ${pattern}`);
        return chains.flatMap((chain) => steps.map((step) => [...chain, step]));
      },
      [[]]
    )
  );
}

const byChain = { m: new Map<string, Term>(), f: new Map<string, Term>() };
for (const term of TERMS) {
  for (const speaker of ['m', 'f'] as const) {
    if (term.speaker && term.speaker !== speaker) continue;
    for (const chain of chainsOf(term)) {
      const key = chain.join('.');
      if (byChain[speaker].has(key)) throw new Error(`Two words for ${key}`);
      byChain[speaker].set(key, term);
    }
  }
}

export function findTerm(chain: readonly StepId[], speaker: Gender): Term | undefined {
  return byChain[speaker].get(chain.join('.'));
}

/** A parent's brother's or sister's child, with the word for when they are older and younger. */
export interface Cousin {
  older: Term;
  younger: Term;
}

const cousins = new Map<string, Cousin>();
export const COUSINS: readonly Cousin[] = COUSIN_BRANCHES.flatMap((branch) =>
  (['m', 'f'] as const).map((gender) => {
    const make = (age: 'older' | 'younger') => {
      const sibling = findTerm([siblingStep(gender, age)], gender);
      if (!sibling) throw new Error('Missing sibling word');
      return makeCousinTerm(branch, gender, age, sibling);
    };
    const cousin = { older: make('older'), younger: make('younger') };
    for (const chain of chainsOf(cousin.older)) cousins.set(chain.join('.'), cousin);
    return cousin;
  })
);

export function findCousin(chain: readonly StepId[]): Cousin | undefined {
  return cousins.get(chain.join('.'));
}
