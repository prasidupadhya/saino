import type { SpeakerGender, StepId } from '../kinship/index.ts';
import type { MascotWho } from './Mascot.tsx';

/** Picks the cartoon relative who looks about right for the person at the end of a chain. */
export function castFor(chain: readonly StepId[], gender: SpeakerGender): MascotWho {
  let generation = 0;
  for (const step of chain) {
    if (step === 'buba' || step === 'ama') generation += 1;
    if (step === 'chhora' || step === 'chhori') generation -= 1;
  }
  const man = gender === 'm';
  if (generation >= 2) return man ? 'hajurbuba' : 'hajurama';
  if (generation < 0) return man ? 'bhanja' : 'bhanji';
  if (man) return 'mama';
  return generation === 1 ? 'ama' : 'maiju';
}
