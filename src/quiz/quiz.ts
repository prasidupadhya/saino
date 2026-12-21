import {
  adaptChain,
  chainsOf,
  COUSINS,
  describeChain,
  genderAt,
  resolveRelation,
  TERMS,
  type Answers,
  type Gender,
  type StepId,
  type Term,
  type TermId,
  type Word
} from '../kinship/index.ts';

export const QUIZ_LENGTH = 10;

type QuestionMode = 'forward' | 'back' | 'describe';

interface PoolItem {
  chain: readonly StepId[];
  mode: QuestionMode;
  /** Position of the cousin step when the question specifies whether that cousin is older or younger. */
  age?: { position: number; value: 'older' | 'younger' };
  /** True when the prompt relies on the inferred cousin-as-sibling rule. */
  viaCousin?: boolean;
}

/**
 * Joined words, such as mamasasura and bhanjibuhari. As wrong options they would look right, and
 * leaving them out keeps every shared challenge link asking the same questions with the same options.
 */
const JOINED_WORDS: readonly TermId[] = [
  'spouse_father_elder_brother',
  'spouse_father_elder_brother_wife',
  'kaka_sasura',
  'kaki_sasu',
  'phupu_sasu',
  'phupaju_sasura',
  'mama_sasura',
  'maiju_sasu',
  'spouse_mother_elder_sister',
  'spouse_mother_elder_sister_husband',
  'saniama_sasu',
  'sanobuba_sasura',
  'bhatija_wife',
  'bhatiji_husband',
  'bhanja_wife',
  'bhanji_husband',
  'bhada_wife',
  'bhadai_husband',
  'sister_son_wife_f',
  'sister_daughter_husband_f',
  'wife_brother_son_wife',
  'wife_brother_daughter_husband',
  'wife_sister_son_wife',
  'wife_sister_daughter_husband',
  'husband_brother_son_wife',
  'husband_brother_daughter_husband',
  'husband_sister_son_wife',
  'husband_sister_daughter_husband'
];

/**
 * Terms that sources genuinely argue about (different main word across saved pages) are skipped
 * as quiz answers, except speaker-split traps where we filter out the other source's unsplit word.
 */
const SKIP_QUIZ_TERMS = new Set<string>([
  ...JOINED_WORDS,
  'jethisasu',
  'amaju_husband',
  'sanobuba',
  'panati',
  'panatini',
  'baraju',
  'barajyai',
  'janati',
  'janatini',
  'khanati',
  'khanatini',
  'bhaibuhari',
  'bahinijwain',
  'sadhu_dai',
  'solti',
  'soltini',
  'jethan_didi',
  'sala_wife',
  'nandebhai',
  'thulohajurbuba',
  'kanchhahajurbuba',
  'jethihajurama',
  'kanchhihajurama',
  'natibuhari',
  'natijwain'
]);

const SPEAKER_SPLIT_IDS = new Set([
  'bhanja',
  'bhanji',
  'bhatija',
  'bhatiji',
  'bhada',
  'bhadai',
  'sister_chhora_f',
  'sister_chhori_f'
]);

/** Extra wrong-answer exclusions so a quiz never marks another source's accepted word wrong. */
const ALSO_ACCEPTED: Record<string, string[]> = {
  bhada: ['भतिजा', 'भतिजो', 'भदाहा'],
  bhadai: ['भतिजी', 'भदैनी'],
  sister_chhora_f: ['भतिजा', 'भतिजो'],
  sister_chhori_f: ['भतिजी'],
  spouse_brother_son_m: ['भतिजा', 'भतिजो', 'भदाहा'],
  spouse_brother_daughter_m: ['भतिजी', 'भदैनी'],
  thuliama_maternal: ['सानीमा', 'सानीआमा'],
  thulobuba_maternal: ['सानाबा', 'सानोबुबा']
};

/** Words the quiz gained later. Their questions go last: challenge links store places in the pool. */
const ADDED_LATER = new Set([
  'spouse_brother_son_m',
  'spouse_brother_daughter_m',
  'spouse_brother_son_f',
  'spouse_brother_daughter_f',
  'spouse_sister_son_f',
  'spouse_sister_daughter_f'
]);

function isQuizSafeTerm(term: Term, allowInferred: boolean): boolean {
  if (SKIP_QUIZ_TERMS.has(term.id)) return false;
  if (term.reviewStatus === 'single-source') return false;
  if (term.reviewStatus === 'inferred' && !allowInferred) return false;
  return true;
}

function answersFor(item: PoolItem): Answers {
  return item.age ? { [item.age.position]: item.age.value } : {};
}

function chainFor(item: PoolItem, speaker: Gender): StepId[] {
  return adaptChain(item.chain, speaker);
}

/** Canonicalizes spousal-side chains so man and woman share one pool slot (swapped via adaptChain). */
function canonicalPoolKey(item: PoolItem): string {
  const c = adaptChain(item.chain, 'm').join('.');
  const agePart = item.age ? `@${item.age.position}:${item.age.value}` : '';
  return `${item.mode}:${c}${agePart}`;
}

function buildPool(): readonly PoolItem[] {
  const items: PoolItem[] = [];
  const later: PoolItem[] = [];
  const seen = new Set<string>();

  const tryAdd = (item: PoolItem) => {
    const key = canonicalPoolKey(item);
    if (seen.has(key)) return;
    const answers = answersFor(item);
    let isLater = false;
    for (const speaker of ['m', 'f'] as const) {
      const chain = chainFor(item, speaker);
      const res = resolveRelation(chain, speaker, answers);
      if (res.kind !== 'resolved' || res.callback.kind !== 'resolved') return;
      if (item.mode === 'describe') {
        if (!res.term.description) return;
      } else {
        const target = item.mode === 'back' ? res.callback.term : res.term;
        if (!isQuizSafeTerm(target, Boolean(item.viaCousin))) return;
        if (!item.viaCousin && (ADDED_LATER.has(target.id) || ADDED_LATER.has(res.term.id))) {
          isLater = true;
        }
      }
    }
    seen.add(key);
    (isLater ? later : items).push(item);
  };

  // 1. Classic speaker traps first (positions 0..3) so every quiz always gets a real speaker trap.
  for (const chain of [
    ['didi', 'chhora'],
    ['didi', 'chhori'],
    ['bahini', 'chhora'],
    ['bahini', 'chhori']
  ] as StepId[][]) {
    tryAdd({ chain, mode: 'forward' });
  }

  // 2. Direct relations from TERMS (length >= 2) in both forward and call-back directions.
  for (const term of TERMS) {
    if (term.reviewStatus === 'inferred' || term.reviewStatus === 'single-source') continue;
    for (const chain of chainsOf(term)) {
      if (chain.length < 2) continue;
      tryAdd({ chain, mode: 'forward' });
      tryAdd({ chain, mode: 'back' });
    }
  }

  // 3. Cousins: forward address (older/younger), call-back (older/younger), and relation description.
  for (const cousin of COUSINS) {
    for (const chain of chainsOf(cousin.older)) {
      for (const value of ['older', 'younger'] as const) {
        tryAdd({ chain, mode: 'forward', age: { position: 2, value } });
        tryAdd({ chain, mode: 'back', age: { position: 2, value } });
      }
      tryAdd({ chain, mode: 'describe', age: { position: 2, value: 'older' } });
    }
  }

  // 4. Real everyday 4-step relations through a cousin (spouse, children, parent's cousin, spouse's cousin).
  const cousinChains = COUSINS.flatMap((c) => chainsOf(c.older));
  for (const cChain of cousinChains) {
    const childStep = cChain[2]!;
    // Elder cousin's spouse (bhauju / bhinaju) — forward & back
    const spouseStep: StepId = childStep === 'chhora' ? 'shrimati' : 'shriman';
    tryAdd({
      chain: [...cChain, spouseStep],
      mode: 'forward',
      age: { position: 2, value: 'older' },
      viaCousin: true
    });
    tryAdd({
      chain: [...cChain, spouseStep],
      mode: 'back',
      age: { position: 2, value: 'older' },
      viaCousin: true
    });

    // Cousin's children (bhanja / bhanji / bhatija / bhatiji / bhada / bhadai / chhora / chhori)
    for (const grandChild of ['chhora', 'chhori'] as const) {
      tryAdd({
        chain: [...cChain, grandChild],
        mode: 'forward',
        viaCousin: true
      });
    }
  }

  // Parent's cousins (father's cousin -> thulobuba/kaka/phupu; mother's cousin -> mama/thuliama/saniama)
  const parentCousinSeeds: [StepId[], ('older' | 'younger')[]][] = [
    [['buba', 'buba', 'dai', 'chhora'], ['older', 'younger']],
    [['buba', 'buba', 'bhai', 'chhora'], ['older', 'younger']],
    [['buba', 'buba', 'didi', 'chhora'], ['older', 'younger']],
    [['buba', 'buba', 'dai', 'chhori'], []],
    [['buba', 'buba', 'bhai', 'chhori'], []],
    [['buba', 'ama', 'bhai', 'chhori'], []],
    [['ama', 'buba', 'bhai', 'chhora'], []],
    [['ama', 'ama', 'didi', 'chhora'], []],
    [['ama', 'ama', 'bahini', 'chhora'], []],
    [['ama', 'ama', 'didi', 'chhori'], ['older', 'younger']],
    [['ama', 'buba', 'dai', 'chhori'], ['older', 'younger']],
    [['ama', 'ama', 'bhai', 'chhori'], ['older', 'younger']]
  ];
  for (const [chain, ages] of parentCousinSeeds) {
    if (ages.length === 0) {
      tryAdd({ chain, mode: 'forward', viaCousin: true });
      tryAdd({ chain, mode: 'back', viaCousin: true });
    } else {
      for (const value of ages) {
        tryAdd({ chain, mode: 'forward', age: { position: 3, value }, viaCousin: true });
        tryAdd({ chain, mode: 'back', age: { position: 3, value }, viaCousin: true });
      }
    }
  }

  // Spouse's cousins (wife's / husband's cousin -> jethan/sala/sali/jethaju/dewar/amaju/nanda)
  for (const branch of [
    ['buba', 'dai'],
    ['buba', 'bhai'],
    ['buba', 'didi'],
    ['ama', 'bhai'],
    ['ama', 'didi'],
    ['ama', 'bahini']
  ] as StepId[][]) {
    for (const child of ['chhora', 'chhori'] as const) {
      for (const value of ['older', 'younger'] as const) {
        tryAdd({
          chain: ['shrimati', ...branch, child],
          mode: 'forward',
          age: { position: 3, value },
          viaCousin: true
        });
      }
    }
  }

  return [...items, ...later];
}

export const QUIZ_POOL: readonly PoolItem[] = buildPool();
export const QUIZ_POOL_SIZE = QUIZ_POOL.length;

export interface QuizWord {
  devanagari: string;
  roman: string;
}

export interface QuizQuestion {
  prompt: string;
  options: QuizWord[];
  answer: QuizWord;
  why: string;
  /** The relation, for opening it in the builder. */
  chain: StepId[];
  answers: Answers;
  /** What you call them, even when the question asks for what they call you. */
  relative: string;
}

interface Solved {
  term: Term;
  word: Word;
  gender: Gender;
  generation: number;
}

const solvedCache = { m: new Map<PoolItem, Solved>(), f: new Map<PoolItem, Solved>() };

function stepGeneration(chain: readonly StepId[], mode: QuestionMode): number {
  const up = chain.filter((s) => s === 'buba' || s === 'ama').length;
  const down = chain.filter((s) => s === 'chhora' || s === 'chhori').length;
  return mode === 'back' ? down - up : up - down;
}

function solveItem(item: PoolItem, speaker: Gender): Solved {
  const cached = solvedCache[speaker].get(item);
  if (cached) return cached;
  const chain = chainFor(item, speaker);
  const res = resolveRelation(chain, speaker, answersFor(item));
  if (res.kind !== 'resolved' || res.callback.kind !== 'resolved') {
    throw new Error(`Quiz item has no single answer: ${item.chain.join('.')}`);
  }
  const term = item.mode === 'back' ? res.callback.term : res.term;
  const word = item.mode === 'describe' ? term.description! : { devanagari: term.devanagari, roman: term.roman };
  const gender = item.mode === 'back' ? speaker : genderAt(chain, speaker);
  const entry: Solved = { term, word, gender, generation: stepGeneration(chain, item.mode) };
  solvedCache[speaker].set(item, entry);
  return entry;
}

/** Indices of speaker-dependent questions (man and woman get different Nepali words). */
const SPEAKER_TRAP_INDICES: readonly number[] = QUIZ_POOL.flatMap((item, index) => {
  if (item.mode === 'describe') return [];
  const m = solveItem(item, 'm');
  const f = solveItem(item, 'f');
  return m.word.devanagari !== f.word.devanagari && item.chain[0] !== 'shrimati' && item.chain[0] !== 'shriman'
    ? [index]
    : [];
});

function makeRandom(seedText: string): () => number {
  let seed = 2166136261;
  for (const char of seedText) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

// Many families call in-laws, nieces and nephews by these, so they are never "wrong" options
// unless the question itself is a sibling/cousin address question or speaker trap.
const CLOSE_FAMILY = new Set(['दाइ', 'भाइ', 'दिदी', 'बहिनी', 'छोरा', 'छोरी']);
const SIBLING_WORDS: readonly QuizWord[] = [
  { devanagari: 'दाइ', roman: 'dai' },
  { devanagari: 'भाइ', roman: 'bhai' },
  { devanagari: 'दिदी', roman: 'didi' },
  { devanagari: 'बहिनी', roman: 'bahini' }
];

const COUSIN_DESCRIPTIONS: Record<Gender, readonly QuizWord[]> = {
  m: COUSINS.filter((c) => c.older.id.includes('_m_')).map((c) => c.older.description!),
  f: COUSINS.filter((c) => c.older.id.includes('_f_')).map((c) => c.older.description!)
};

/** Long forms of another word, such as bhaibuhari for buhari. As wrong options they would look right. */
const LONGER_FORMS = new Set<string>([
  ...JOINED_WORDS,
  'bhaibuhari',
  'bahinijwain',
  'sala_wife',
  'amaju_husband'
]);

/** Pre-indexed unique distractor candidates by gender and generation for O(1) option generation. */
interface DistractorBank {
  word: QuizWord;
  gender: Gender;
  generation: number;
}

const DISTRACTOR_BANK: readonly DistractorBank[] = (() => {
  const byKey = new Map<string, DistractorBank>();
  for (const term of TERMS) {
    if (LONGER_FORMS.has(term.id)) continue;
    if (CLOSE_FAMILY.has(term.devanagari)) continue;
    if (term.devanagari === 'बुबा' || term.devanagari === 'आमा') continue;
    if (term.reviewStatus === 'single-source' || term.reviewStatus === 'inferred') continue;
    const [chain] = chainsOf(term);
    if (!chain || chain.length < 2) continue;
    const gender = genderAt(chain, term.speaker ?? 'm');
    const key = `${gender}:${term.devanagari}`;
    if (!byKey.has(key)) {
      byKey.set(key, {
        word: { devanagari: term.devanagari, roman: term.roman },
        gender,
        generation: stepGeneration(chain, 'forward')
      });
    }
  }
  return [...byKey.values()];
})();

function toWord({ devanagari, roman }: Word): QuizWord {
  return { devanagari, roman };
}

function makeOptions(index: number, speaker: Gender, random: () => number): QuizWord[] {
  const item = QUIZ_POOL[index]!;
  const solved = solveItem(item, speaker);

  if (item.mode === 'describe') {
    const others = shuffle(
      COUSIN_DESCRIPTIONS[solved.gender].filter((w) => w.devanagari !== solved.word.devanagari),
      random
    );
    return shuffle([toWord(solved.word), ...others.slice(0, 3)], random);
  }

  if (item.chain.length === 3 && item.age) {
    return shuffle(SIBLING_WORDS, random);
  }

  const { term, word, gender, generation } = solved;
  const options: QuizWord[] = [toWord(word)];
  const blocked = new Set<string>([
    word.devanagari,
    ...(term.address ?? []).map((a) => a.devanagari),
    ...(term.variants ?? []).map((v) => v.devanagari),
    ...(ALSO_ACCEPTED[term.id] ?? [])
  ]);

  const add = (candidate: Word) => {
    if (blocked.has(candidate.devanagari)) return;
    if (!SPEAKER_SPLIT_IDS.has(term.id) && term.reviewNote?.includes(candidate.devanagari)) return;
    blocked.add(candidate.devanagari);
    options.push(toWord(candidate));
  };

  // Best distractor: what the other speaker uses for the same relation.
  if (item.mode === 'forward') {
    const other = solveItem(item, speaker === 'm' ? 'f' : 'm');
    if (other.gender === gender) add(other.word);
  }

  // Next best: same gender, closest generation.
  const candidates = shuffle(
    DISTRACTOR_BANK.filter((d) => d.gender === gender),
    random
  ).sort((a, b) => Math.abs(a.generation - generation) - Math.abs(b.generation - generation));

  for (const candidate of candidates) {
    if (options.length === 4) break;
    add(candidate.word);
  }

  // Fallback for sibling/child answers if needed
  for (const fallback of SIBLING_WORDS) {
    if (options.length === 4) break;
    add(fallback);
  }

  return shuffle(options, random);
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function buildPrompt(item: PoolItem, chain: StepId[]): string {
  const person = `your ${describeChain(chain)}`;
  if (item.mode === 'describe') {
    return `How do you describe ${person} in Nepali?`;
  }

  if (!item.age) {
    return item.mode === 'back'
      ? `What does ${person} call you?`
      : `What do you call ${person}?`;
  }

  const { position, value } = item.age;
  // Direct 3-step cousin (position 2, chain length 3)
  if (chain.length === 3 && position === 2) {
    return item.mode === 'back'
      ? `What does ${person} (${value} than you) call you?`
      : `What do you call ${person}, who is ${value} than you?`;
  }

  // 4-step chain where position 2 is a cousin of the speaker (e.g. ama.bhai.chhora.shrimati)
  if (position === 2) {
    return item.mode === 'back'
      ? `What does ${person} call you (if the cousin is ${value} than you)?`
      : `What do you call ${person} (if the cousin is ${value} than you)?`;
  }

  // 4-step chain where position 3 is a cousin of the first node (father's, mother's, or spouse's cousin)
  const anchor = describeChain(chain.slice(0, 1));
  return item.mode === 'back'
    ? `What does ${person} (${value} than your ${anchor}) call you?`
    : `What do you call ${person}, who is ${value} than your ${anchor}?`;
}

/** Some relatives are spoken to with a different word, so the question must say which one it wants. */
function askForFormalWord(prompt: string): string {
  return prompt
    .replace(/^What do you call /, 'What is the formal word for ')
    .replace(/^What does (.*) call you/, 'What is the formal word $1 has for you');
}

function makeQuestion(index: number, speaker: Gender, seed: string): QuizQuestion {
  const item = QUIZ_POOL[index]!;
  const chain = chainFor(item, speaker);
  const { term, word } = solveItem(item, speaker);
  const relation = lowerFirst(term.relationLabel);

  let why: string;
  if (item.mode === 'describe') {
    why = `In Nepali you call a cousin by a sibling word, and describe the relation as ${word.roman}.`;
  } else if (item.mode === 'back') {
    why = term.address
      ? `To them you are their ${relation}, so you are their ${term.roman}.`
      : `To them you are their ${relation}, so they say ${term.roman}.`;
  } else {
    why = term.reason;
  }

  return {
    prompt: term.address ? askForFormalWord(buildPrompt(item, chain)) : buildPrompt(item, chain),
    options: makeOptions(index, speaker, makeRandom(`${seed}/${index}`)),
    answer: toWord(word),
    why,
    chain,
    answers: answersFor(item),
    relative: solveItem({ ...item, mode: 'forward' }, speaker).word.roman
  };
}

/**
 * Ten diverse random questions as a short 20-char base-36 code (2 chars per index, up to 1,296 items).
 * Pass `avoid` (recently played indices) to prevent back-to-back repeats across rounds.
 */
export function newQuizCode(
  random: () => number = Math.random,
  avoid: readonly number[] = []
): string {
  const avoidSet = new Set(avoid);
  const freshTraps = SPEAKER_TRAP_INDICES.filter((i) => !avoidSet.has(i));
  const trapPool = freshTraps.length > 0 ? freshTraps : SPEAKER_TRAP_INDICES;
  const trap = trapPool[Math.floor(random() * trapPool.length)]!;

  const chosen: number[] = [trap];
  // Some words differ for a man and fall together for a woman, so both have to stay varied.
  const used = { m: new Set<string>(), f: new Set<string>() };
  const answerOf = (idx: number, speaker: Gender) =>
    solveItem(QUIZ_POOL[idx]!, speaker).word.devanagari;
  const isRepeat = (idx: number) =>
    used.m.has(answerOf(idx, 'm')) || used.f.has(answerOf(idx, 'f'));
  const recordWord = (idx: number) => {
    used.m.add(answerOf(idx, 'm'));
    used.f.add(answerOf(idx, 'f'));
  };
  recordWord(trap);

  const allRest = [...QUIZ_POOL.keys()].filter((i) => i !== trap);
  const freshRest = shuffle(
    allRest.filter((i) => !avoidSet.has(i)),
    random
  );
  const staleRest = shuffle(
    allRest.filter((i) => avoidSet.has(i)),
    random
  );
  const ordered = [...freshRest, ...staleRest];

  // First pass: never ask for the same answer twice and cap cousin-rule chains at 3.
  let cousinRuleCount = QUIZ_POOL[trap]!.viaCousin ? 1 : 0;
  for (const idx of ordered) {
    if (chosen.length === QUIZ_LENGTH) break;
    const item = QUIZ_POOL[idx]!;
    if (item.viaCousin && cousinRuleCount >= 3) continue;
    if (isRepeat(idx)) continue;
    chosen.push(idx);
    recordWord(idx);
    if (item.viaCousin) cousinRuleCount++;
  }

  // Fallback pass if pool/filter was tight
  for (const idx of ordered) {
    if (chosen.length === QUIZ_LENGTH) break;
    if (chosen.includes(idx)) continue;
    chosen.push(idx);
  }

  return shuffle(chosen, random)
    .map((i) => i.toString(36).padStart(2, '0'))
    .join('');
}

export function decodeQuizCode(code: string): number[] | null {
  if (!/^[0-9a-z]+$/.test(code) || code.length !== QUIZ_LENGTH * 2) return null;
  const indexes = code.match(/../g)!.map((pair) => parseInt(pair, 36));
  const valid = indexes.every((i) => i < QUIZ_POOL.length) && new Set(indexes).size === QUIZ_LENGTH;
  return valid ? indexes : null;
}

export function buildQuiz(code: string, speaker: Gender): QuizQuestion[] {
  const indexes = decodeQuizCode(code);
  if (!indexes) throw new Error('Bad quiz code');
  return indexes.map((i) => makeQuestion(i, speaker, code));
}

export interface Challenge {
  code: string;
  score: number;
}

export function parseChallenge(search: string): { challenge: Challenge | null; broken: boolean } {
  const params = new URLSearchParams(search);
  const code = params.get('q');
  const rawScore = params.get('s');
  if (code === null && rawScore === null) return { challenge: null, broken: false };

  const score = /^\d{1,2}$/.test(rawScore ?? '') ? Number(rawScore) : NaN;
  if (!code || !decodeQuizCode(code) || !(score <= QUIZ_LENGTH)) {
    return { challenge: null, broken: true };
  }
  return { challenge: { code, score }, broken: false };
}

export function challengeSearch({ code, score }: Challenge): string {
  return `?q=${code}&s=${score}`;
}
