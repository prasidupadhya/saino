import type { GlossaryEntry, GlossarySection } from './glossary.ts';
import type { Word } from './types.ts';

/** Everyday English for the words the dictionary uses. */
const ENGLISH: Record<string, string> = {
  older: 'elder',
  big: 'elder',
  little: 'younger',
  small: 'younger',
  mom: 'mother',
  mum: 'mother',
  mummy: 'mother',
  dad: 'father',
  daddy: 'father',
  papa: 'father',
  grandpa: 'grandfather',
  grandma: 'grandmother',
  auntie: 'aunt',
  aunty: 'aunt'
};

/**
 * Folds spellings that sound alike into one: kaka and kaaka, phupu and fupu, भाई and भाइ. Both the
 * dictionary and the search go through this, so it only has to be consistent, not correct.
 */
export function sound(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[’'‘`]/g, '')
    .replace(/[-–/]/g, ' ')
    // "Brother in law" is one idea. Split up, it would also find a brother's father-in-law.
    .replace(/ in law\b/g, 'inlaw')
    // Devanagari: short and long vowels, nasal marks, and letters that share a sound
    .replace(/जुवा/g, 'ज्वा')
    .replace(/ई/g, 'इ')
    .replace(/ी/g, 'ि')
    .replace(/ऊ/g, 'उ')
    .replace(/ू/g, 'ु')
    .replace(/[ँं\u200c\u200d]|्(?= |$)/g, '')
    .replace(/व/g, 'ब')
    .replace(/[शष]/g, 'स')
    .replace(/ण/g, 'न')
    .replace(/ञ्/g, 'न्')
    // Roman: xora, vauju and fupu are how many people type chhora, bhauju and phupu
    .replace(/x/g, 'ch')
    .replace(/f/g, 'p')
    .replace(/[vw]/g, 'b')
    .replace(/z/g, 'j')
    .replace(/([bcdgjkpst])h+/g, '$1')
    .replace(/juba/g, 'jba')
    .replace(/yai/g, 'ai')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

interface Indexed {
  /** Whole words and phrases, for telling an exact match from a partial one. */
  phrases: Set<string>;
  text: string;
}

const indexed = new WeakMap<GlossaryEntry, Indexed>();

function indexOf(entry: GlossaryEntry): Indexed {
  const known = indexed.get(entry);
  if (known) return known;
  const words: Word[] = entry.words.flatMap((term) => [
    term,
    ...(term.address ?? []),
    ...(term.description ? [term.description] : []),
    ...(term.variants ?? [])
  ]);
  const own = entry.words.flatMap((term) => [term, ...(term.variants ?? [])]);
  const all = [entry.relation, entry.keywords, ...words.flatMap((w) => [w.devanagari, w.roman])].map(sound);
  // Written as one word or two, "thulo buba" is the same person.
  const text = ` ${all.flatMap((phrase) => [phrase, phrase.replace(/ /g, '')]).join(' ')} `;
  const phrases = new Set(
    [entry.relation, ...own.flatMap((w) => [w.devanagari, w.roman])].map((p) => sound(p).replace(/ /g, ''))
  );
  const result = { phrases, text };
  indexed.set(entry, result);
  return result;
}

/** 2 when the search is exactly this entry's word or relation, 1 when it is part of it, else 0. */
function scoreOf(entry: GlossaryEntry, query: string): number {
  const { phrases, text } = indexOf(entry);
  const english = query.toLowerCase().replace(/[a-z]+/g, (word) => ENGLISH[word] ?? word);
  let best = 0;
  for (const wanted of new Set([sound(query), sound(english)])) {
    const joined = wanted.replace(/ /g, '');
    // Nothing left to go on, such as "zzz" folded to one letter.
    if (joined.length < Math.min(2, query.length)) continue;
    if (phrases.has(joined)) return 2;
    // Two or three letters turn up inside half the dictionary, so they must start a word.
    const found = (part: string) => text.includes(part.length < 4 ? ` ${part}` : part);
    if (found(joined) || wanted.split(' ').every(found)) best = 1;
  }
  return best;
}

export function matchesGlossaryQuery(entry: GlossaryEntry, query: string): boolean {
  return scoreOf(entry, query) > 0;
}

/** True when a search is exactly one of the dictionary's words or relations. */
export function isGlossaryWord(sections: readonly GlossarySection[], query: string): boolean {
  return sections.some(({ entries }) => entries.some((entry) => scoreOf(entry, query) === 2));
}

/** The entries a search finds, with exact matches and their sections first. */
export function searchGlossary(sections: readonly GlossarySection[], query: string): GlossarySection[] {
  const best = (section: { scored: { score: number }[] }) => section.scored[0]!.score;
  return sections
    .map((section) => ({
      section,
      scored: section.entries
        .map((entry) => ({ entry, score: scoreOf(entry, query) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
    }))
    .filter(({ scored }) => scored.length > 0)
    .sort((a, b) => best(b) - best(a))
    .map(({ section, scored }) => ({ ...section, entries: scored.map(({ entry }) => entry) }));
}
