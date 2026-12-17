import { resolveRelation } from './resolve.ts';
import { adaptChainForSpeaker } from './steps.ts';
import { buildCousinTerm, TERMS, type StaticTermId } from './terms.ts';
import type { DisambiguationAnswers, SpeakerGender, StepId, TermEntry } from './types.ts';

interface ExampleLookup {
  speaker: SpeakerGender;
  chains: StepId[][];
  answers?: DisambiguationAnswers;
}

/** One or more chains that lead to each word. */
const EXAMPLE_CHAINS: Record<string, ExampleLookup> = {
  buba: { speaker: 'm', chains: [['buba']] },
  ama: { speaker: 'm', chains: [['ama']] },
  dai: { speaker: 'm', chains: [['dai']] },
  bhai: { speaker: 'm', chains: [['bhai']] },
  didi: { speaker: 'f', chains: [['didi']] },
  bahini: { speaker: 'f', chains: [['bahini']] },
  shriman: { speaker: 'f', chains: [['shriman']] },
  shrimati: { speaker: 'm', chains: [['shrimati']] },
  chhora: { speaker: 'm', chains: [['chhora']] },
  chhori: { speaker: 'f', chains: [['chhori']] },
  hajurbuba: { speaker: 'm', chains: [['buba', 'buba']] },
  hajurama: { speaker: 'f', chains: [['ama', 'ama']] },
  jijububa: { speaker: 'm', chains: [['buba', 'buba', 'buba']] },
  jijuama: { speaker: 'f', chains: [['ama', 'ama', 'ama']] },
  thulohajurbuba: { speaker: 'm', chains: [['buba', 'buba', 'dai']] },
  kanchhahajurbuba: { speaker: 'm', chains: [['buba', 'buba', 'bhai']] },
  jethihajurama: { speaker: 'm', chains: [['buba', 'buba', 'dai', 'shrimati']] },
  kanchhihajurama: { speaker: 'm', chains: [['buba', 'buba', 'bhai', 'shrimati']] },
  thulobuba_paternal: { speaker: 'm', chains: [['buba', 'dai']] },
  thuliama_paternal: { speaker: 'm', chains: [['buba', 'dai', 'shrimati']] },
  kaka: { speaker: 'm', chains: [['buba', 'bhai']] },
  kaki: { speaker: 'm', chains: [['buba', 'bhai', 'shrimati']] },
  phupu: { speaker: 'm', chains: [['buba', 'didi']] },
  phupaju: { speaker: 'm', chains: [['buba', 'didi', 'shriman']] },
  mama: { speaker: 'm', chains: [['ama', 'bhai']] },
  maiju: { speaker: 'm', chains: [['ama', 'bhai', 'shrimati']] },
  thuliama_maternal: { speaker: 'm', chains: [['ama', 'didi']] },
  thulobuba_maternal: { speaker: 'm', chains: [['ama', 'didi', 'shriman']] },
  saniama: { speaker: 'f', chains: [['ama', 'bahini']] },
  sanobuba: { speaker: 'm', chains: [['ama', 'bahini', 'shriman']] },
  bhauju: { speaker: 'm', chains: [['dai', 'shrimati']] },
  bhaibuhari: { speaker: 'm', chains: [['bhai', 'shrimati']] },
  bhinaju: { speaker: 'm', chains: [['didi', 'shriman']] },
  bahinijwain: { speaker: 'm', chains: [['bahini', 'shriman']] },
  bhatija: { speaker: 'm', chains: [['dai', 'chhora'], ['bhai', 'chhora']] },
  bhatiji: { speaker: 'm', chains: [['dai', 'chhori'], ['bhai', 'chhori']] },
  bhada: { speaker: 'f', chains: [['dai', 'chhora']] },
  bhadai: { speaker: 'f', chains: [['dai', 'chhori']] },
  bhanja: { speaker: 'm', chains: [['didi', 'chhora']] },
  bhanji: { speaker: 'm', chains: [['didi', 'chhori']] },
  sister_chhora_f: { speaker: 'f', chains: [['didi', 'chhora'], ['bahini', 'chhora']] },
  sister_chhori_f: { speaker: 'f', chains: [['didi', 'chhori'], ['bahini', 'chhori']] },
  spouse_brother_son_f: { speaker: 'f', chains: [['shriman', 'dai', 'chhora'], ['shriman', 'bhai', 'chhora']] },
  spouse_brother_daughter_f: { speaker: 'f', chains: [['shriman', 'dai', 'chhori'], ['shriman', 'bhai', 'chhori']] },
  spouse_sister_son_f: { speaker: 'f', chains: [['shriman', 'didi', 'chhora']] },
  spouse_sister_daughter_f: { speaker: 'f', chains: [['shriman', 'bahini', 'chhori']] },
  spouse_brother_son_m: { speaker: 'm', chains: [['shrimati', 'dai', 'chhora']] },
  spouse_brother_daughter_m: { speaker: 'm', chains: [['shrimati', 'bhai', 'chhori']] },
  spouse_sister_son_m: { speaker: 'm', chains: [['shrimati', 'didi', 'chhora'], ['shrimati', 'bahini', 'chhora']] },
  spouse_sister_daughter_m: { speaker: 'm', chains: [['shrimati', 'didi', 'chhori'], ['shrimati', 'bahini', 'chhori']] },
  buhari: { speaker: 'm', chains: [['chhora', 'shrimati']] },
  jwain: { speaker: 'm', chains: [['chhori', 'shriman']] },
  nati: { speaker: 'm', chains: [['chhora', 'chhora']] },
  natini: { speaker: 'f', chains: [['chhori', 'chhori']] },
  natibuhari: { speaker: 'm', chains: [['chhora', 'chhora', 'shrimati']] },
  natijwain: { speaker: 'f', chains: [['chhori', 'chhori', 'shriman']] },
  panati: { speaker: 'm', chains: [['chhora', 'chhora', 'chhora']] },
  panatini: { speaker: 'f', chains: [['chhori', 'chhori', 'chhori']] },
  samdhi: { speaker: 'm', chains: [['chhora', 'shrimati', 'buba']] },
  samdhini: { speaker: 'f', chains: [['chhori', 'shriman', 'ama']] },
  sasura: { speaker: 'm', chains: [['shrimati', 'buba']] },
  sasu: { speaker: 'f', chains: [['shriman', 'ama']] },
  spouse_hajurbuba: { speaker: 'm', chains: [['shrimati', 'buba', 'buba']] },
  spouse_hajurama: { speaker: 'f', chains: [['shriman', 'ama', 'ama']] },
  jethan: { speaker: 'm', chains: [['shrimati', 'dai']] },
  sala: { speaker: 'm', chains: [['shrimati', 'bhai']] },
  jethisasu: { speaker: 'm', chains: [['shrimati', 'didi']] },
  sali: { speaker: 'm', chains: [['shrimati', 'bahini']] },
  jethan_didi: { speaker: 'm', chains: [['shrimati', 'dai', 'shrimati']] },
  sala_wife: { speaker: 'm', chains: [['shrimati', 'bhai', 'shrimati']] },
  sadhu_dai: { speaker: 'm', chains: [['shrimati', 'didi', 'shriman']] },
  sadhu_bhai: { speaker: 'm', chains: [['shrimati', 'bahini', 'shriman']] },
  jethaju: { speaker: 'f', chains: [['shriman', 'dai']] },
  jethani: { speaker: 'f', chains: [['shriman', 'dai', 'shrimati']] },
  dewar: { speaker: 'f', chains: [['shriman', 'bhai']] },
  deurani: { speaker: 'f', chains: [['shriman', 'bhai', 'shrimati']] },
  amaju: { speaker: 'f', chains: [['shriman', 'didi']] },
  nanda: { speaker: 'f', chains: [['shriman', 'bahini']] },
  amaju_husband: { speaker: 'f', chains: [['shriman', 'didi', 'shriman']] },
  nandebhai: { speaker: 'f', chains: [['shriman', 'bahini', 'shriman']] },
  solti: { speaker: 'f', chains: [['dai', 'shrimati', 'bhai']] },
  soltini: { speaker: 'm', chains: [['dai', 'shrimati', 'bahini']] },
  sibling_grandson: { speaker: 'm', chains: [['bhai', 'chhora', 'chhora'], ['dai', 'chhora', 'chhora']] },
  sibling_granddaughter: { speaker: 'm', chains: [['bhai', 'chhori', 'chhori'], ['dai', 'chhori', 'chhori']] },
  husband_brother_grandson: { speaker: 'f', chains: [['shriman', 'bhai', 'chhora', 'chhora'], ['shriman', 'dai', 'chhora', 'chhora']] },
  husband_brother_granddaughter: { speaker: 'f', chains: [['shriman', 'bhai', 'chhori', 'chhori'], ['shriman', 'dai', 'chhori', 'chhori']] },
  cousin_thulobuba_m_older: { speaker: 'm', chains: [['buba', 'dai', 'chhora']], answers: { 'relativeAge:2': 'older' } },
  cousin_kaka_f_younger: { speaker: 'f', chains: [['buba', 'bhai', 'chhori']], answers: { 'relativeAge:2': 'younger' } },
  cousin_phupu_m_older: { speaker: 'm', chains: [['buba', 'didi', 'chhora']], answers: { 'relativeAge:2': 'older' } },
  cousin_mama_m_older: { speaker: 'm', chains: [['ama', 'bhai', 'chhora']], answers: { 'relativeAge:2': 'older' } },
  cousin_mama_f_younger: { speaker: 'f', chains: [['ama', 'dai', 'chhori']], answers: { 'relativeAge:2': 'younger' } },
  cousin_thuliama_f_older: { speaker: 'm', chains: [['ama', 'didi', 'chhori']], answers: { 'relativeAge:2': 'older' } },
  cousin_saniama_m_younger: { speaker: 'f', chains: [['ama', 'bahini', 'chhora']], answers: { 'relativeAge:2': 'younger' } }
};

/** What this relative calls the speaker, without repeats. */
export function getCallBackTerms(termId: string, speaker: SpeakerGender): TermEntry[] {
  const example = EXAMPLE_CHAINS[termId];
  if (!example) return [];
  const byWord = new Map<string, TermEntry>();
  for (const chain of example.chains) {
    const result = resolveRelation(adaptChainForSpeaker(chain, speaker), speaker, example.answers);
    if (result.kind === 'resolved' && result.callback.kind === 'resolved') {
      const { term } = result.callback;
      if (!byWord.has(term.devanagari)) byWord.set(term.devanagari, term);
    }
  }
  return [...byWord.values()];
}

export interface GlossaryEntry {
  id: string;
  relation: string;
  speakerScope: TermEntry['speakerScope'];
  /** Usually one word. Cousins have two: older than you, then younger. */
  words: TermEntry[];
  /** A chain that opens this word in the builder. */
  chain: StepId[];
  chainSpeaker: SpeakerGender;
  callBacks: Record<SpeakerGender, TermEntry[]>;
  /** Extra English words people search for. */
  keywords: string;
}

export interface GlossarySection {
  id: string;
  title: string;
  entries: GlossaryEntry[];
}

interface SectionPlan {
  id: string;
  title: string;
  terms: StaticTermId[];
}

const SECTION_PLAN: SectionPlan[] = [
  {
    id: 'home',
    title: 'Parents, siblings and children',
    terms: ['buba', 'ama', 'dai', 'bhai', 'didi', 'bahini', 'shriman', 'shrimati', 'chhora', 'chhori']
  },
  {
    id: 'grandparents',
    title: 'Grandparents',
    terms: [
      'hajurbuba', 'hajurama', 'thulohajurbuba', 'jethihajurama', 'kanchhahajurbuba',
      'kanchhihajurama', 'jijububa', 'jijuama'
    ]
  },
  {
    id: 'father',
    title: 'Father’s side',
    terms: ['thulobuba_paternal', 'thuliama_paternal', 'kaka', 'kaki', 'phupu', 'phupaju']
  },
  {
    id: 'mother',
    title: 'Mother’s side',
    terms: ['mama', 'maiju', 'thuliama_maternal', 'thulobuba_maternal', 'saniama', 'sanobuba']
  },
  { id: 'cousins', title: 'Cousins', terms: [] },
  {
    id: 'siblings',
    title: 'Siblings’ families',
    terms: [
      'bhauju', 'bhaibuhari', 'bhinaju', 'bahinijwain', 'bhatija', 'bhatiji', 'bhanja', 'bhanji',
      'bhada', 'bhadai', 'sister_chhora_f', 'sister_chhori_f', 'sibling_grandson',
      'sibling_granddaughter', 'solti', 'soltini'
    ]
  },
  {
    id: 'grandchildren',
    title: 'Children’s families',
    terms: [
      'buhari', 'jwain', 'samdhi', 'samdhini', 'nati', 'natini', 'natibuhari', 'natijwain',
      'panati', 'panatini'
    ]
  },
  {
    id: 'spouse',
    title: 'Husband’s or wife’s parents',
    terms: ['sasura', 'sasu', 'spouse_hajurbuba', 'spouse_hajurama']
  },
  {
    id: 'wife',
    title: 'Wife’s side',
    terms: [
      'jethan', 'jethan_didi', 'sala', 'sala_wife', 'jethisasu', 'sadhu_dai', 'sali', 'sadhu_bhai',
      'spouse_brother_son_m', 'spouse_brother_daughter_m', 'spouse_sister_son_m',
      'spouse_sister_daughter_m'
    ]
  },
  {
    id: 'husband',
    title: 'Husband’s side',
    terms: [
      'jethaju', 'jethani', 'dewar', 'deurani', 'amaju', 'amaju_husband', 'nanda', 'nandebhai',
      'spouse_brother_son_f', 'spouse_brother_daughter_f', 'spouse_sister_son_f',
      'spouse_sister_daughter_f', 'husband_brother_grandson', 'husband_brother_granddaughter'
    ]
  }
];

const KEYWORD_GROUPS: [string, StaticTermId[]][] = [
  ['dad', ['buba']],
  ['mom mum', ['ama']],
  ['grandpa', ['hajurbuba', 'spouse_hajurbuba']],
  ['grandma', ['hajurama', 'spouse_hajurama']],
  ['uncle', ['thulobuba_paternal', 'kaka', 'phupaju', 'mama', 'thulobuba_maternal', 'sanobuba']],
  ['aunt aunty', ['thuliama_paternal', 'kaki', 'phupu', 'maiju', 'thuliama_maternal', 'saniama']],
  [
    'nephew',
    ['bhatija', 'bhanja', 'bhada', 'sister_chhora_f', 'spouse_brother_son_f', 'spouse_sister_son_f',
      'spouse_brother_son_m', 'spouse_sister_son_m']
  ],
  [
    'niece',
    ['bhatiji', 'bhanji', 'bhadai', 'sister_chhori_f', 'spouse_brother_daughter_f',
      'spouse_sister_daughter_f', 'spouse_brother_daughter_m', 'spouse_sister_daughter_m']
  ],
  [
    'brother-in-law',
    ['bhinaju', 'bahinijwain', 'jethan', 'sala', 'sadhu_dai', 'sadhu_bhai', 'jethaju', 'dewar',
      'amaju_husband', 'nandebhai']
  ],
  [
    'sister-in-law',
    ['bhauju', 'bhaibuhari', 'jethan_didi', 'sala_wife', 'jethisasu', 'sali', 'jethani', 'deurani',
      'amaju', 'nanda']
  ],
  ['son-in-law', ['jwain']],
  ['daughter-in-law', ['buhari']]
];

function makeStaticEntry(id: StaticTermId): GlossaryEntry {
  const term: TermEntry = TERMS[id];
  const example = EXAMPLE_CHAINS[id];
  return {
    id,
    relation: term.relationLabel.replace(/ \((man|woman) speaking\)$/, ''),
    speakerScope: term.speakerScope,
    words: [term],
    chain: example.chains[0],
    chainSpeaker: example.speaker,
    callBacks: { m: getCallBackTerms(id, 'm'), f: getCallBackTerms(id, 'f') },
    keywords: KEYWORD_GROUPS.filter(([, ids]) => ids.includes(id))
      .map(([words]) => words)
      .join(' ')
  };
}

const COUSIN_PARENTS = [
  ['thulobuba', 'buba', 'dai'],
  ['kaka', 'buba', 'bhai'],
  ['phupu', 'buba', 'didi'],
  ['mama', 'ama', 'bhai'],
  ['thuliama', 'ama', 'didi'],
  ['saniama', 'ama', 'bahini']
] as const;

function makeCousinEntries(): GlossaryEntry[] {
  return COUSIN_PARENTS.flatMap(([branch, parent, sibling]) =>
    (['chhora', 'chhori'] as const).map((child) => {
      const gender = child === 'chhora' ? 'm' : 'f';
      const words = [
        buildCousinTerm(branch, gender, 'older'),
        buildCousinTerm(branch, gender, 'younger')
      ];
      const back = (speaker: SpeakerGender) =>
        speaker === 'm' ? [TERMS.bhai, TERMS.dai] : [TERMS.bahini, TERMS.didi];
      return {
        id: `cousin_${branch}_${gender}`,
        relation: words[0].relationLabel.replace(/ \(.*\)$/, ''),
        speakerScope: 'both' as const,
        words,
        chain: [parent, sibling, child],
        chainSpeaker: 'm' as const,
        callBacks: { m: back('m'), f: back('f') },
        keywords: 'cousin'
      };
    })
  );
}

/** Every word Saino knows, grouped for reading. */
export function buildGlossary(): GlossarySection[] {
  return SECTION_PLAN.map(({ id, title, terms }) => ({
    id,
    title,
    entries: id === 'cousins' ? makeCousinEntries() : terms.map(makeStaticEntry)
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
        w.descriptionDevanagari ?? '',
        w.descriptionRoman ?? '',
        ...w.variants.flatMap((v) => [v.devanagari, v.roman])
      ])
    ].join(' ')
  );
  return normalize(query).split(/\s+/).every((part) => haystack.includes(part));
}
