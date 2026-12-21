import { STEPS, type Gender, type StepId } from '../kinship/index.ts';
import type { MascotWho } from './Mascot.tsx';

/** Generations above the speaker: a mother is 1, a son is -1. */
function generationOf(chain: readonly StepId[]): number {
  return chain.reduce((sum, step) => {
    const { group } = STEPS[step];
    return sum + (group === 'parent' ? 1 : group === 'child' ? -1 : 0);
  }, 0);
}

/**
 * Picks the cartoon relative who looks about right for the person at the end of a chain.
 * The spelling settles which cousins are older, since the chain alone cannot say.
 */
export function castFor(chain: readonly StepId[], gender: Gender, roman = ''): MascotWho {
  const pick = (man: MascotWho, woman: MascotWho) => (gender === 'm' ? man : woman);
  const generation = generationOf(chain);
  if (generation >= 4) return pick('baraju', 'barajyai');
  if (generation === 3) return pick('jijububa', 'jijuama');
  if (generation === 2) return pick('hajurbuba', 'hajurama');

  // A spouse is about as old as the relative they married.
  const married = chain.length > 0 && STEPS[chain.at(-1)!].group === 'spouse';
  const family = married ? chain.slice(0, -1) : chain;
  const last = family.at(-1);

  if (generation === 1) {
    if (last === 'buba' || last === 'ama') return pick('buba', 'ama');
    const isMothersBrother = family.at(-2) === 'ama' && (last === 'dai' || last === 'bhai');
    if (isMothersBrother) return pick('mama', 'maiju');
    return last === 'dai' || last === 'didi'
      ? pick('thulobuba', 'thuliama')
      : pick('kaka', 'saniama');
  }
  if (generation === 0) {
    if (last === undefined) return pick('man', 'woman');
    if (last === 'buba' || last === 'ama') return pick('buba', 'ama');
    if (married) return pick('jwain', 'buhari');
    const isElder = last === 'dai' || last === 'didi' || /(dai|didi)$/.test(roman);
    return isElder ? pick('dai', 'didi') : pick('bhai', 'bahini');
  }
  if (married) return pick('jwain', 'buhari');
  if (generation <= -2) return pick('nati', 'natini');
  return chain.length === 1 ? pick('chhora', 'chhori') : pick('bhanja', 'bhanji');
}
