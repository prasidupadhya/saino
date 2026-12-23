import { STEPS, type StepId } from '../kinship/index.ts';

/** Part of a relation as it was said, and one chain it can mean: "grandfather" is mother's father. */
export interface Piece {
  said: string;
  chain: readonly StepId[];
}

/** Two words that together mean one wider word. */
const WIDER: [string, string, string][] = [
  ['elder brother', 'younger brother', 'brother'],
  ['elder sister', 'younger sister', 'sister'],
  ['father', 'mother', 'parent'],
  ['son', 'daughter', 'child'],
  ['husband', 'wife', 'spouse'],
  ['brother', 'sister', 'sibling']
];

/** Words that together have a shorter name. The longest come first. */
const SHORTER: [string, string][] = [
  ['parent’s sibling’s son', 'cousin brother'],
  ['parent’s sibling’s daughter', 'cousin sister'],
  ['parent’s sibling’s child', 'cousin'],
  ['parent’s parent’s parent', 'great grandparent'],
  ['parent’s parent’s father', 'great grandfather'],
  ['parent’s parent’s mother', 'great grandmother'],
  ['parent’s parent', 'grandparent'],
  ['parent’s father', 'grandfather'],
  ['parent’s mother', 'grandmother'],
  ['child’s child', 'grandchild'],
  ['child’s son', 'grandson'],
  ['child’s daughter', 'granddaughter']
];

function widen(a: readonly string[], b: readonly string[]): string[] | undefined {
  if (a.length !== b.length) return undefined;
  const different = a.flatMap((word, i) => (word === b[i] ? [] : [i]));
  if (different.length !== 1) return undefined;
  const at = different[0]!;
  const wider = WIDER.find(([x, y]) => (x === a[at] && y === b[at]) || (x === b[at] && y === a[at]));
  return wider && a.map((word, i) => (i === at ? wider[2] : word));
}

const shorten = (line: string) =>
  SHORTER.reduce(
    (text, [long, short]) => text.replace(new RegExp(`(?<=^|’s )${long}(?=$|’s )`, 'g'), short),
    line
  );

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
  return [...new Set(lines.map((line) => shorten(line.join('’s '))))];
}

export const sayPieces = (pieces: readonly Piece[]) => pieces.map((piece) => piece.said).join('’s ');

/** For each piece, the chains it can still mean. */
type Box = Map<string, readonly StepId[]>[];

const keyOf = (options: Box[number]) => [...options.keys()].sort().join(' ');

/** Joins boxes that differ in one piece only, so uncle or aunt is said once and not chain by chain. */
function join(boxes: Box[]): Box[] {
  let all = boxes;
  for (let before = Infinity; all.length < before; ) {
    before = all.length;
    for (let at = 0; at < all[0]!.length; at++) {
      const byRest = new Map<string, Box>();
      for (const box of all) {
        const rest = box.map((options, i) => (i === at ? '' : keyOf(options))).join('|');
        const same = byRest.get(rest);
        byRest.set(rest, same ? same.map((options, i) => (i === at ? new Map([...options, ...box[at]!]) : options)) : box);
      }
      all = [...byRest.values()];
    }
  }
  return all;
}

const boxOf = (pieces: readonly Piece[]): Box =>
  pieces.map(({ chain }) => new Map([[chain.join('.'), chain]]));

/**
 * Says what sets `some` apart from everyone else the question could mean. Pieces that are the same
 * for all of them stay as they were said, so grandfather's aunt is not spelled out as father's
 * father's parent's sister. When only the side of the family matters, that is all it says.
 */
export function describePieces(
  some: readonly (readonly Piece[])[],
  everyone: readonly (readonly Piece[])[]
): string[] {
  const said = everyone[0]!.map((piece) => piece.said);
  const full = said.map((_, i) => new Map(everyone.map((pieces) => [pieces[i]!.chain.join('.'), pieces[i]!.chain])));

  const lines = join(some.map(boxOf)).flatMap((box) => {
    const different = box.flatMap((options, i) => (options.size === full[i]!.size ? [] : [i]));
    if (different.length === 1 && different[0] === 0 && said[0]) {
      const side = sideOf([...box[0]!.values()], [...full[0]!.values()]);
      if (side) return [`on your ${side}’s side`];
    }
    return box.reduce<string[]>(
      (starts, options, i) => {
        const names = different.includes(i) || !said[i] ? describeChains([...options.values()]) : [said[i]];
        return starts.flatMap((start) => names.map((name) => (start ? `${start}’s ${name}` : name)));
      },
      ['']
    );
  });
  const sides = new Set([...full[0]!.values()].map((chain) => chain[0]));
  return [...new Set(lines.map((line) => sayGrandparent(line, sides.size === 1 ? '' : said[0] ? 'your' : 'their')))];
}

/** Father's father is grandfather. `whose` adds the side, for when the question did not say it. */
function sayGrandparent(line: string, whose: string): string {
  const [, side, parent] = line.match(/^(father|mother)’s (father|mother|parent)(?=’s |$)/) ?? [];
  if (!side) return line;
  const short = `grand${line.slice(`${side}’s `.length)}`;
  return parent && whose ? `${short} on ${whose} ${side}’s side` : short;
}

/** Father or mother, when `some` are all the ones that go through them. */
function sideOf(some: (readonly StepId[])[], all: (readonly StepId[])[]): string | undefined {
  const [first] = some[0]!;
  if (STEPS[first!].group !== 'parent' || some.some((chain) => chain.length === 1 || chain[0] !== first)) return undefined;
  return all.filter((chain) => chain[0] === first).length === some.length
    ? STEPS[first!].english.toLowerCase()
    : undefined;
}
