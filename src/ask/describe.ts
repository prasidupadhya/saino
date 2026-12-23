import { STEPS, type StepId } from '../kinship/index.ts';

/** Two words that together mean one wider word. */
const WIDER: [string, string, string][] = [
  ['elder brother', 'younger brother', 'brother'],
  ['elder sister', 'younger sister', 'sister'],
  ['father', 'mother', 'parent'],
  ['son', 'daughter', 'child'],
  ['husband', 'wife', 'spouse'],
  ['brother', 'sister', 'sibling']
];

function widen(a: readonly string[], b: readonly string[]): string[] | undefined {
  if (a.length !== b.length) return undefined;
  const different = a.flatMap((word, i) => (word === b[i] ? [] : [i]));
  if (different.length !== 1) return undefined;
  const at = different[0]!;
  const wider = WIDER.find(([x, y]) => (x === a[at] && y === b[at]) || (x === b[at] && y === a[at]));
  return wider && a.map((word, i) => (i === at ? wider[2] : word));
}

/** Many chains in as few words as possible: father's elder and younger brother become father's brother. */
export function describeChains(chains: readonly (readonly StepId[])[]): string[] {
  let lines = chains.map((chain) => chain.map((id) => STEPS[id].english.toLowerCase()));
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const wider = widen(lines[i]!, lines[j]!);
      if (!wider) continue;
      lines = [...lines.filter((_, k) => k !== i && k !== j), wider];
      // Start again, since the wider line may join up with one already passed.
      i = -1;
      break;
    }
  }
  return [...new Set(lines.map((line) => line.join('’s ')))];
}
