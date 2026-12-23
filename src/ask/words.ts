import { chainsOf, STEPS, TERMS, type Gender, type StepId } from '../kinship/index.ts';
import { sound } from '../kinship/search.ts';

/** One relation a word can mean. "Bhatija" is a brother's son for a man, a husband's brother's son for a woman. */
export interface Meaning {
  chain: StepId[];
  /** Set when only a man or only a woman says it. */
  speaker?: Gender;
}

/** A word people type, and who it can be. */
export interface Word {
  /** How to say it back in English. */
  name?: string;
  /** How to say it back when it is Nepali and English has no one name for it. */
  roman?: string;
  meanings: Meaning[];
}

const expand = (...patterns: string[]): Meaning[] =>
  chainsOf({ chains: patterns }).map((chain) => ({ chain }));

/** English words, by the chains they can mean. P, C, Br, Si and Sp are as in terms.ts. */
const ENGLISH: Record<string, string[]> = {
  'father dad daddy papa pa pop pops': ['buba'],
  'mother mom mum mommy mummy': ['ama'],
  'parent folks': ['P'],
  'brother bro': ['Br'],
  'sister sis': ['Si'],
  'sibling': ['Br', 'Si'],
  'son': ['chhora'],
  'daughter': ['chhori'],
  'child children kid kids offspring': ['C'],
  'husband hubby': ['shriman'],
  'wife wives wifey': ['shrimati'],
  'spouse partner': ['Sp'],
  'grandfather grandpa granddad grandad granddaddy': ['P.buba'],
  'grandmother grandma granny gran grandmom grandmum': ['P.ama'],
  'grandparent': ['P.P'],
  'grandson': ['C.chhora'],
  'granddaughter': ['C.chhori'],
  'grandchild grandchildren grandkid': ['C.C'],
  'uncle': ['buba.Br', 'ama.Br', 'P.Si.shriman'],
  'aunt auntie aunty': ['buba.Si', 'ama.Si', 'P.Br.shrimati'],
  'cousin': ['P.Br.C', 'P.Si.C'],
  'secondcousin': ['P.P.Br.C.C', 'P.P.Si.C.C'],
  'cosister': ['shriman.Br.shrimati'],
  'cobrother': ['shrimati.Si.shriman'],
  'cousinbrother': ['P.Br.chhora', 'P.Si.chhora'],
  'cousinsister': ['P.Br.chhori', 'P.Si.chhori'],
  'nephew': ['Br.chhora', 'Si.chhora'],
  'niece': ['Br.chhori', 'Si.chhori'],
  'granduncle': ['P.P.Br', 'P.P.Si.shriman'],
  'grandaunt': ['P.P.Si', 'P.P.Br.shrimati'],
  'grandnephew': ['Br.C.chhora', 'Si.C.chhora'],
  'grandniece': ['Br.C.chhori', 'Si.C.chhori'],
  'fatherinlaw': ['Sp.buba'],
  'motherinlaw': ['Sp.ama'],
  'parentinlaw inlaw': ['Sp.P'],
  'brotherinlaw': ['Sp.Br', 'Si.shriman', 'Sp.Si.shriman'],
  'sisterinlaw': ['Sp.Si', 'Br.shrimati', 'Sp.Br.shrimati'],
  'soninlaw': ['chhori.shriman'],
  'daughterinlaw': ['chhora.shrimati'],
  'grandfatherinlaw': ['Sp.P.buba'],
  'grandmotherinlaw': ['Sp.P.ama']
};

/** Nepali words people type that are not a main word or a listed spelling in terms.ts. */
const NEPALI: Record<string, string[]> = {
  'dajubhai दाजुभाइ': ['Br'],
  'didibahini दिदीबहिनी': ['Si'],
  'chhorachhori छोराछोरी': ['C'],
  'aama muwa muma mumma mamu mami मुवा ममी': ['ama'],
  'buwa bua buaa bau babu बाउ बुआ': ['buba'],
  'dajai dajyu dada दाज्यू दादा': ['dai'],
  'budha budho बुढा बुढो poi पोइ dulaha': ['shriman'],
  'budhi बुढी joi जोइ dulahi': ['shrimati'],
  'hajurba hajurbaba हजुरबा': ['P.buba'],
  'bajyai bajai boju बोजू': ['P.ama'],
  'natinatina नातिनातिना': ['C.C']
};

/** "Motherinlaw" as people write it. */
const nameOf = (word: string) =>
  word
    .replace(/inlaw$/, '-in-law')
    .replace(/^grand(?=uncle|aunt|nephew|niece)/, 'great ')
    .replace(/^co(?=sister|brother)/, 'co-')
    .replace(/^(second|cousin)(?=.)/, '$1 ');

const lexicon = new Map<string, Word>();
const isSame = (a: Meaning, b: Meaning) => a.speaker === b.speaker && a.chain.join() === b.chain.join();

function learn(word: string, meanings: Meaning[], roman?: string) {
  const key = sound(word).replace(/ /g, '');
  const known = lexicon.get(key) ?? { roman, meanings: [] };
  const added = meanings.filter((m) => !known.meanings.some((k) => isSame(k, m)));
  lexicon.set(key, { ...known, meanings: [...known.meanings, ...added] });
}

/** A son is a son first, although a woman also calls her sister's son chhora. */
const isClose = (section: string) => section === 'home' || section === 'grandchildren';
const spellings = TERMS.flatMap((term) =>
  [term, ...(term.variants ?? [])].flatMap((word) =>
    [word.devanagari, word.roman].map((text) => ({
      term,
      key: sound(text).replace(/ /g, ''),
      isMain: word === term
    }))
  )
);
const mainKeys = new Set(spellings.filter((s) => s.isMain).map((s) => s.key));
const closeKeys = new Set(spellings.filter((s) => isClose(s.term.section)).map((s) => s.key));
for (const { term, key, isMain } of spellings) {
  if (closeKeys.has(key) && !isClose(term.section)) continue;
  // Sali is a wife's sister first, even if some families also say it for someone else.
  if (mainKeys.has(key) && !isMain) continue;
  const meanings = chainsOf(term).map((chain) => ({ chain, speaker: term.speaker }));
  // The husband or wife in a chain already says who is asking.
  learn(key, meanings.map((m) => (STEPS[m.chain[0]!].group === 'spouse' ? { chain: m.chain } : m)), term.roman);
}
for (const [words, patterns] of Object.entries(ENGLISH)) {
  const all = words.split(' ');
  const known: Word = { name: nameOf(all[0]!), meanings: expand(...patterns) };
  for (const word of all) {
    lexicon.set(sound(word), known);
    lexicon.set(sound(`${word}s`), known);
  }
}
for (const [words, patterns] of Object.entries(NEPALI)) {
  for (const word of words.split(' ')) if (!lexicon.has(sound(word))) learn(word, expand(...patterns));
}

export const wordFor = (key: string): Word | undefined => lexicon.get(key);

/** One slip of the finger: a letter missing, added, changed or swapped with the next. */
function isOneSlipAway(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [restA, restB] = [a.slice(i), b.slice(i)];
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** "Mohter" is mother. Short words are left alone, since one letter makes them another word. */
export function nearMiss(key: string): Word | undefined {
  if (key.length < 5) return undefined;
  const close = [...lexicon].filter(([word]) => word.length >= 5 && isOneSlipAway(key, word));
  return close.length > 0 && new Set(close.map(([, word]) => JSON.stringify(word.meanings))).size === 1
    ? close[0]![1]
    : undefined;
}
