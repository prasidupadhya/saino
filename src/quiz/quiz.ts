import {
  adaptChainForSpeaker,
  describeChainEnglish,
  resolveRelation,
  type SpeakerGender,
  type StepId,
  type TermEntry
} from '../kinship/index.ts';

export const QUIZ_LENGTH = 10;

interface PoolItem {
  chain: string;
  /** 'back' asks what the relative calls you. */
  ask?: 'back';
  /** Cousins only. */
  age?: 'older' | 'younger';
}

/**
 * Challenge links store positions in this list, so only ever ADD to the end.
 * Wife and husband swap for the other speaker, so both friends get the same question.
 * Words our sources really argue about are left out: a quiz should not mark those wrong.
 */
const POOL: readonly PoolItem[] = [
  { chain: 'didi.chhora' },
  { chain: 'didi.chhori' },
  { chain: 'bahini.chhora' },
  { chain: 'bahini.chhori' },
  { chain: 'buba.buba' },
  { chain: 'ama.ama' },
  { chain: 'buba.buba.buba' },
  { chain: 'buba.dai' },
  { chain: 'buba.dai.shrimati' },
  { chain: 'buba.bhai' },
  { chain: 'buba.bhai.shrimati' },
  { chain: 'buba.didi' },
  { chain: 'buba.bahini' },
  { chain: 'buba.didi.shriman' },
  { chain: 'ama.dai' },
  { chain: 'ama.bhai' },
  { chain: 'ama.bhai.shrimati' },
  { chain: 'ama.didi' },
  { chain: 'ama.didi.shriman' },
  { chain: 'ama.bahini' },
  { chain: 'dai.shrimati' },
  { chain: 'didi.shriman' },
  { chain: 'dai.chhora' },
  { chain: 'bhai.chhori' },
  { chain: 'chhora.shrimati' },
  { chain: 'chhori.shriman' },
  { chain: 'chhori.chhora' },
  { chain: 'chhora.chhori' },
  { chain: 'shrimati.buba' },
  { chain: 'shrimati.ama' },
  { chain: 'shrimati.dai' },
  { chain: 'shrimati.bhai' },
  { chain: 'shrimati.bahini' },
  { chain: 'chhora.shrimati.buba' },
  { chain: 'chhori.shriman.ama' },
  { chain: 'ama.bhai.chhora', age: 'older' },
  { chain: 'buba.bhai.chhori', age: 'older' },
  { chain: 'ama.didi.chhora', age: 'younger' },
  { chain: 'buba.didi.chhori', age: 'younger' },
  { chain: 'ama.bhai', ask: 'back' },
  { chain: 'buba.bhai', ask: 'back' },
  { chain: 'buba.buba', ask: 'back' },
  { chain: 'shrimati.buba', ask: 'back' },
  { chain: 'dai.shrimati', ask: 'back' },
  { chain: 'didi.shriman', ask: 'back' }
];

/** Sister's children: the word that changes most between a man and a woman. */
const SPEAKER_TRAPS = [0, 1, 2, 3];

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
  answers: Record<string, string>;
}

interface Solved {
  term: TermEntry;
  gender: SpeakerGender;
}

function chainFor(item: PoolItem, speaker: SpeakerGender): StepId[] {
  return adaptChainForSpeaker(item.chain.split('.') as StepId[], speaker);
}

function ageAnswers(item: PoolItem): Record<string, string> {
  return item.age ? { 'relativeAge:2': item.age } : {};
}

const solved = { m: new Map<PoolItem, Solved>(), f: new Map<PoolItem, Solved>() };

function solve(item: PoolItem, speaker: SpeakerGender): Solved {
  const known = solved[speaker].get(item);
  if (known) return known;
  const result = resolveRelation(chainFor(item, speaker), speaker, ageAnswers(item));
  if (result.kind !== 'resolved' || result.callback.kind !== 'resolved') {
    throw new Error(`Quiz item has no single answer: ${item.chain}`);
  }
  const answer: Solved =
    item.ask === 'back'
      ? { term: result.callback.term, gender: speaker }
      : { term: result.term, gender: result.targetGender };
  solved[speaker].set(item, answer);
  return answer;
}

/** Steps up (parents) or down (children) the family tree, seen from whoever says the word. */
function generation(item: PoolItem): number {
  const steps = item.chain.split('.');
  const up = steps.filter((s) => s === 'buba' || s === 'ama').length;
  const down = steps.filter((s) => s === 'chhora' || s === 'chhori').length;
  return item.ask === 'back' ? down - up : up - down;
}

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
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Many families call in-laws, nieces and nephews by these, so they are never "wrong" options.
const CLOSE_FAMILY = new Set(['दाइ', 'भाइ', 'दिदी', 'बहिनी', 'छोरा', 'छोरी']);
const SIBLING_WORDS: QuizWord[] = [
  { devanagari: 'दाइ', roman: 'dai' },
  { devanagari: 'भाइ', roman: 'bhai' },
  { devanagari: 'दिदी', roman: 'didi' },
  { devanagari: 'बहिनी', roman: 'bahini' }
];

function toWord({ devanagari, roman }: QuizWord): QuizWord {
  return { devanagari, roman };
}

function makeOptions(index: number, speaker: SpeakerGender, random: () => number): QuizWord[] {
  const item = POOL[index];
  if (item.age) return shuffle(SIBLING_WORDS, random);

  const { term, gender } = solve(item, speaker);
  const options = [toWord(term)];
  const add = (word: QuizWord) => {
    const alsoRight =
      term.variants.some((v) => v.devanagari === word.devanagari) ||
      (!SPEAKER_TRAPS.includes(index) && term.reviewNote?.includes(word.devanagari));
    if (alsoRight || options.some((o) => o.devanagari === word.devanagari)) return;
    options.push(toWord(word));
  };

  // The best wrong answer is the word the other speaker would use.
  if (item.ask !== 'back') {
    const other = solve(item, speaker === 'm' ? 'f' : 'm');
    if (other.gender === gender) add(other.term);
  }
  // After that, people of the same generation are the hardest to tell apart.
  const distance = (other: PoolItem) => Math.abs(generation(other) - generation(item));
  const others = shuffle(POOL, random).sort((a, b) => distance(a) - distance(b));
  for (const other of others) {
    if (options.length === 4) break;
    const candidate = solve(other, speaker);
    if (candidate.gender === gender && !CLOSE_FAMILY.has(candidate.term.devanagari)) {
      add(candidate.term);
    }
  }
  return shuffle(options, random);
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function makeQuestion(index: number, speaker: SpeakerGender, seed: string): QuizQuestion {
  const item = POOL[index];
  const chain = chainFor(item, speaker);
  const { term } = solve(item, speaker);
  const person = `your ${describeChainEnglish(chain)}`;
  const relation = lowerFirst(term.relationLabel.replace(/ \(.*\)$/, ''));

  return {
    prompt:
      item.ask === 'back'
        ? `What does ${person} call you?`
        : `What do you call ${person}${item.age ? `, who is ${item.age} than you` : ''}?`,
    options: makeOptions(index, speaker, makeRandom(`${seed}/${index}`)),
    answer: toWord(term),
    why:
      item.ask === 'back'
        ? `To them you are their ${relation}, so they say ${term.roman}.`
        : term.reason,
    chain,
    answers: ageAnswers(item)
  };
}

/** Ten random questions as a short code: two base-36 characters for each place in POOL. */
export function newQuizCode(random: () => number = Math.random): string {
  const trap = SPEAKER_TRAPS[Math.floor(random() * SPEAKER_TRAPS.length)];
  const rest = shuffle([...POOL.keys()].filter((i) => i !== trap), random);
  return shuffle([trap, ...rest.slice(0, QUIZ_LENGTH - 1)], random)
    .map((i) => i.toString(36).padStart(2, '0'))
    .join('');
}

function decodeQuizCode(code: string): number[] | null {
  if (!/^[0-9a-z]+$/.test(code) || code.length !== QUIZ_LENGTH * 2) return null;
  const indexes = code.match(/../g)!.map((pair) => parseInt(pair, 36));
  const valid = indexes.every((i) => i < POOL.length) && new Set(indexes).size === QUIZ_LENGTH;
  return valid ? indexes : null;
}

export function buildQuiz(code: string, speaker: SpeakerGender): QuizQuestion[] {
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
