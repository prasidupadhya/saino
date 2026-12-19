import { chainsOf, COUSINS } from './lookup.ts';
import { resolveRelation } from './resolve.ts';
import { adaptChain } from './steps.ts';
import { TERMS } from './terms.ts';
import type { Answer, Answers, Gender, SectionId, StepId, Term } from './types.ts';

export interface GlossaryEntry {
  id: string;
  relation: string;
  /** Set when only a man or only a woman uses this word. */
  speaker?: Gender;
  /** Usually one word. Cousins have two: older than you, then younger. */
  words: Term[];
  /** A chain that opens this word in the builder (adapted for speaker at link time). */
  chain: StepId[];
  callBacks: Record<Gender, Term[]>;
  keywords: string;
}

export interface GlossarySection {
  id: SectionId;
  title: string;
  entries: GlossaryEntry[];
}

const SECTION_TITLES: readonly { id: SectionId; title: string }[] = [
  { id: 'home', title: 'Parents, siblings and children' },
  { id: 'grandparents', title: 'Grandparents' },
  { id: 'father', title: 'Father’s side' },
  { id: 'mother', title: 'Mother’s side' },
  { id: 'cousins', title: 'Cousins' },
  { id: 'siblings', title: 'Siblings’ families' },
  { id: 'grandchildren', title: 'Children’s families' },
  { id: 'spouse', title: 'Husband’s or wife’s parents' },
  { id: 'wife', title: 'Wife’s side' },
  { id: 'husband', title: 'Husband’s side' }
];

/** What this relative calls the speaker across every chain for this term, without repeats. */
export function callBacksOf(term: Term, speaker: Gender): Term[] {
  if (term.speaker && term.speaker !== speaker) return [];
  const byWord = new Map<string, Term>();
  const ageAnswer: Answer | undefined = term.id.endsWith('_older')
    ? 'older'
    : term.id.endsWith('_younger')
      ? 'younger'
      : undefined;

  for (const raw of chainsOf(term)) {
    const chain = adaptChain(raw, speaker);
    const answers: Answers = ageAnswer ? { [chain.length - 1]: ageAnswer } : {};
    const result = resolveRelation(chain, speaker, answers);
    if (result.kind === 'resolved' && result.callback.kind === 'resolved') {
      const { term: back } = result.callback;
      if (!byWord.has(back.devanagari)) byWord.set(back.devanagari, back);
    }
  }
  return [...byWord.values()];
}

function makeStaticEntry(term: Term): GlossaryEntry {
  const [chain] = chainsOf(term);
  return {
    id: term.id,
    relation: term.relationLabel,
    speaker: term.speaker,
    words: [term],
    chain,
    callBacks: { m: callBacksOf(term, 'm'), f: callBacksOf(term, 'f') },
    keywords: term.search ?? ''
  };
}

function makeCousinEntries(): GlossaryEntry[] {
  return COUSINS.map(({ older, younger }) => {
    const [chain] = chainsOf(older);
    return {
      id: older.id.replace(/_older$/, ''),
      relation: older.relationLabel,
      words: [older, younger],
      chain,
      callBacks: {
        m: [...callBacksOf(older, 'm'), ...callBacksOf(younger, 'm')],
        f: [...callBacksOf(older, 'f'), ...callBacksOf(younger, 'f')]
      },
      keywords: older.search ?? 'cousin'
    };
  });
}

/** Every word Saino knows, grouped for reading. Derived directly from TERMS and COUSINS. */
export function buildGlossary(): GlossarySection[] {
  const bySection = new Map<SectionId, GlossaryEntry[]>();
  for (const { id } of SECTION_TITLES) bySection.set(id, []);
  for (const term of TERMS) {
    bySection.get(term.section)!.push(makeStaticEntry(term));
  }
  bySection.set('cousins', makeCousinEntries());

  return SECTION_TITLES.map(({ id, title }) => ({
    id,
    title,
    entries: bySection.get(id)!
  }));
}

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFC').replace(/[’']/g, '').replace(/-/g, ' ');
}

/** True when every search word appears somewhere in the entry. */
export function matchesGlossaryQuery(entry: GlossaryEntry, query: string): boolean {
  const haystack = normalize(
    [
      entry.relation,
      entry.keywords,
      ...entry.words.flatMap((w) => [
        w.devanagari,
        w.roman,
        ...(w.address ?? []).flatMap((a) => [a.devanagari, a.roman]),
        w.description?.devanagari ?? '',
        w.description?.roman ?? '',
        ...(w.variants ?? []).flatMap((v) => [v.devanagari, v.roman])
      ])
    ].join(' ')
  );
  return normalize(query).split(/\s+/).every((part) => haystack.includes(part));
}
