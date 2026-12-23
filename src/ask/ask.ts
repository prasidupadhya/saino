import {
  canAddStep,
  genderAt,
  invertChain,
  MAX_STEPS,
  resolveRelation,
  STEPS,
  type Answer,
  type Answers,
  type Gender,
  type PersonQuestion,
  type Result,
  type StepId,
  type Term
} from '../kinship/index.ts';
import { describeChains, describePieces, sayPieces, type Piece } from './describe.ts';
import { readTopic, type Topic } from './chat.ts';
import { isOutside, readQuestion, readRoad, readSpeaker, type Part, type Road } from './read.ts';
import type { Meaning } from './words.ts';

/** One relation a question can be about. */
export interface Relation {
  chain: StepId[];
  /** Set when the question or the chain says who is asking. */
  speaker: Gender | null;
  answers: Answers;
  /** The same chain, cut the way it was said. */
  pieces: Piece[];
}

export interface AskRow {
  term: Term;
  /** Who this word is for, and when: "mother's brother's son", "if older than you". */
  lines: { who: string; when?: string }[];
  /** What to open in the builder. */
  open: Relation;
  /** The full result behind the first line. */
  result: Extract<Result, { kind: 'resolved' }>;
}

export type AskReply =
  | {
      kind: 'answer';
      /** What you call them, what they call you, what one relative calls another, or who says a word to you. */
      about: 'call' | 'back' | 'theirs' | 'who';
      /** Who is speaking when it is not you: "son". */
      caller?: string;
      /** Who the question was about, in English: "mother's brother". */
      person: string;
      rows: AskRow[];
      relations: Relation[];
      /** "Stepmother" and "ex wife" get the usual word and a note. */
      road?: Road;
    }
  /** Hello, thank you, who are you. */
  | { kind: 'chat'; topic: Topic }
  /** Friends, teachers and others who are not on the family tree. */
  | { kind: 'outside'; word: string }
  /** Something else altogether, such as the weather. */
  | { kind: 'off-topic' }
  /** "Who calls me phupu?" from a man. */
  | { kind: 'nobody'; word: string; speaker: Gender }
  | { kind: 'self' }
  /** A word in the middle that Saino does not know, such as "friend's mother". */
  | { kind: 'unknown'; word: string }
  /** "Her husband" with nobody asked about before. */
  | { kind: 'who' }
  /** "Brother's husband" and other chains the builder does not make. */
  | { kind: 'no-fit' }
  | { kind: 'too-long' }
  | { kind: 'empty' };

type Answered = Extract<AskReply, { kind: 'answer' }>;

/** More readings than this and the answer would not help anyone. */
const MOST_READINGS = 600;

class Unclear extends Error {
  constructor(readonly reply: AskReply) {
    super(reply.kind);
  }
}

type Kin = Extract<Part, { kind: 'kin' }>;

const PARENTS: StepId[] = ['buba', 'ama'];
const CHILDREN: StepId[] = ['chhora', 'chhori'];

/** Each "great" adds a generation: one more parent going up, one more child going down. */
function deepen(meanings: Meaning[], great: number): Meaning[] {
  let deeper = meanings;
  for (let i = 0; i < great; i++) {
    deeper = deeper.flatMap(({ chain, speaker }) => {
      const goesUp = STEPS[chain[0]!].group === 'parent';
      const at = STEPS[chain[0]!].group === 'sibling' ? 1 : 0;
      return (goesUp ? PARENTS : CHILDREN).map((step) => ({
        chain: [...chain.slice(0, at), step, ...chain.slice(at)],
        speaker
      }));
    });
  }
  return deeper;
}

const lastSibling = (chain: readonly StepId[]) =>
  chain.filter((step) => STEPS[step].group === 'sibling').at(-1);

/** How to say a relative back: "aunt", "elder brother", "mother's brother" for mama, or just "phupu". */
function say(kin: Kin, meanings: readonly Meaning[], extra: string): string {
  const great = 'great '.repeat(kin.great);
  if (kin.name) return `${extra}${great}${kin.name}`;
  const lines = describeChains(meanings.map((meaning) => meaning.chain));
  return lines.length === 1 || !kin.roman ? lines.join(' or ') : `${extra}${great}${kin.roman}`;
}

/** Puts one more relative on the end of every reading so far. */
function add(
  before: readonly Relation[],
  kin: Kin,
  age: 'older' | 'younger' | undefined,
  gender: Gender | undefined
): Relation[] {
  let meanings = deepen(kin.meanings, kin.great);
  let extra = '';
  if (gender) {
    const fits = meanings.filter((m) => genderAt(m.chain, null) === gender);
    if (fits.length > 0 && fits.length < meanings.length) {
      meanings = fits;
      extra = gender === 'm' ? 'male ' : 'female ';
    }
  }
  const isElder = (step: StepId) => step === 'dai' || step === 'didi';
  // "Older cousin" compares the cousin with you, "older uncle" the uncle with your parent.
  const isCousin = (chain: readonly StepId[]) =>
    chain.length === 3 && STEPS[chain[2]!].group === 'child' && STEPS[chain[0]!].group === 'parent';
  if (age) {
    const fits = meanings.filter((m) => {
      const sibling = lastSibling(m.chain);
      return isCousin(m.chain) || (sibling && isElder(sibling) === (age === 'older'));
    });
    if (fits.length > 0) {
      const isSaid = fits.length < meanings.length || fits.some((m) => isCousin(m.chain));
      if (isSaid) extra = `${age === 'older' ? 'elder' : 'younger'} ${extra}`;
      meanings = fits;
    }
  }
  const said = say(kin, meanings, extra);

  if (before.length * meanings.length > MOST_READINGS) throw new Unclear({ kind: 'too-long' });
  const all = before.flatMap((so) =>
    meanings.flatMap((meaning): Relation[] => {
      const isStart = so.chain.length === 0;
      const [first] = meaning.chain;
      const bySpouse = first === 'shriman' ? 'f' : first === 'shrimati' ? 'm' : undefined;
      const asked = meaning.speaker ?? bySpouse;
      const from = genderAt(so.chain, so.speaker);
      if (asked && from && from !== asked) return [];
      const speaker = isStart ? (so.speaker ?? asked ?? null) : so.speaker;
      const chain = [...so.chain, ...meaning.chain];
      const answers =
        age && isCousin(meaning.chain) ? { ...so.answers, [chain.length - 1]: age } : so.answers;
      const fits = meaning.chain.every((step, i) => {
        const at = so.chain.length + i;
        return STEPS[step].group !== 'spouse' || at >= MAX_STEPS || canAddStep(chain.slice(0, at), step, speaker);
      });
      return fits ? [{ chain, speaker, answers, pieces: [...so.pieces, { said, chain: meaning.chain }] }] : [];
    })
  );
  if (all.length === 0) throw new Unclear({ kind: 'no-fit' });
  const short = all.filter(({ chain }) => chain.length <= MAX_STEPS);
  if (short.length === 0) throw new Unclear({ kind: 'too-long' });
  return short;
}

/** Reads the parts of one person, such as "my mother's elder brother's wife". */
function readPerson(
  parts: readonly Part[],
  speaker: Gender | null,
  context: readonly Relation[]
): Relation[] {
  const start: Relation[] = [{ chain: [], speaker, answers: {}, pieces: [] }];
  // "Wife of my mother's brother" is said back to front.
  const pieces: Part[][] = [[]];
  // "On my father's side" says which of them, so it is kept apart.
  const sides: Kin[] = [];
  for (const [i, part] of parts.entries()) {
    const isSide = (at: number) => parts[at]?.kind === 'kin' && parts[at + 1]?.kind === 'side';
    if (part.kind === 'of') pieces.unshift([]);
    else if (part.kind === 'kin' && isSide(i)) sides.push(part);
    else if (!(part.kind === 'my' && isSide(i + 1))) pieces[0]!.push(part);
  }

  let people = start;

  for (const piece of pieces) {
    let age: 'older' | 'younger' | undefined;
    let gender: Gender | undefined;
    let last: { kin: Kin; before: Relation[] } | undefined;

    for (let i = 0; i < piece.length; i++) {
      const part = piece[i]!;
      switch (part.kind) {
        case 'my':
          // "Ram, my mother's brother" starts over at my.
          // In "kaka ko chhora mero ke parchha" it only asks what he is to me.
          if (last && !last.kin.owns && piece.slice(i + 1).some((p) => p.kind === 'kin')) people = start;
          break;
        case 'their':
          if (last) break;
          if (context.length === 0) throw new Unclear({ kind: 'who' });
          people = context.map((r) => ({ ...r, speaker: r.speaker ?? speaker }));
          break;
        case 'unknown':
          if (part.blocks) throw new Unclear({ kind: 'unknown', word: part.text });
          break;
        case 'gender':
          gender = part.gender;
          break;
        case 'age': {
          const follows = piece.slice(i + 1).find((p) => p.kind !== 'gender');
          if (follows?.kind === 'kin' || !last) age = part.age;
          else people = add(last.before, last.kin, part.age, undefined);
          break;
        }
        case 'kin': {
          last = { kin: part, before: people };
          people = add(people, part, age, gender);
          age = undefined;
          gender = undefined;
          break;
        }
      }
    }
  }

  // "On my father's side" picks the uncles that go through him, or starts from him.
  for (const side of sides) {
    const firsts = side.meanings.map((m) => m.chain.join());
    const onSide = people.filter(({ chain }) => firsts.includes(chain[0]!));
    if (onSide.length > 0) {
      const onlySome = onSide.length < people.length;
      const said = ` on your ${say(side, side.meanings, '')}’s side`;
      people = onSide.map((one) => ({
        ...one,
        pieces: one.pieces.map((piece, i) =>
          onlySome && i === one.pieces.length - 1 ? { ...piece, said: piece.said + said } : piece
        )
      }));
    } else {
      const from = add(start, side, undefined, undefined);
      people = from.flatMap((one) =>
        people.map((person) => ({
          ...person,
          chain: [...one.chain, ...person.chain],
          pieces: [...one.pieces, ...person.pieces],
          speaker: one.speaker
        }))
      );
    }
  }
  const named = people.filter(({ chain }) => chain.length > 0);
  if (named.length === 0) throw new Unclear({ kind: 'empty' });
  return named;
}

interface Condition {
  key: string;
  value: string;
  text: string;
}

interface Ending {
  relation: Relation;
  result: Result;
  conditions: Condition[];
}

function conditionFor(question: PersonQuestion, value: Answer, chain: readonly StepId[]): Condition {
  const { position, prompt, options } = question;
  const than =
    prompt.match(/older or younger (than .*)\?$/)?.[1] ??
    // "Is this your father, or his brother?"
    `than ${prompt.match(/^Is this (your .*), or (?:his|her) /)?.[1] ?? 'you'}`;
  // Only a cousin's options are plain "Older" and "Younger". Others name a brother or sister.
  const { gender } = STEPS[chain[position]!];
  const person = /^(Older|Younger)$/.test(options[0]!.label) ? 'cousin' : gender === 'm' ? 'brother' : 'sister';
  // "Her husband" is clearer than "that brother" when the question is about his wife.
  const partner = position === chain.length - 2 && STEPS[chain.at(-1)!].group === 'spouse';
  const whose = partner ? (gender === 'm' ? 'her husband' : 'his wife') : `that ${person}`;
  const who = position === chain.length - 1 ? '' : `${whose} is `;
  return {
    key: String(position),
    value,
    text: `${who}${value} ${than}`
  };
}

/** Follows every open question to its end, so nobody has to answer one first. */
function endings(relation: Relation, conditions: Condition[] = []): Ending[] {
  const { chain, speaker, answers } = relation;
  const result = resolveRelation(chain, speaker, answers);
  if (result.kind !== 'question' || result.question.kind !== 'person') {
    return [{ relation, result, conditions }];
  }
  const { question } = result;
  // Nobody says "my father's son" for themselves, so the brother is meant.
  const options = question.options.filter((option) => option.value !== 'same');
  return options.flatMap(({ value }) =>
    endings(
      { ...relation, answers: { ...answers, [question.position]: value } },
      options.length > 1 ? [...conditions, conditionFor(question, value, chain)] : conditions
    )
  );
}

/** Drops a condition when the word is the same either way. */
function merge(sets: Condition[][]): Condition[][] {
  for (const [i, a] of sets.entries()) {
    for (const b of sets.slice(i + 1)) {
      if (a.length !== b.length || !a.every((c, k) => c.key === b[k]!.key)) continue;
      const different = a.filter((c, k) => c.value !== b[k]!.value);
      if (different.length > 1) continue;
      const kept = a.filter((c) => c !== different[0]);
      return merge([...sets.filter((s) => s !== a && s !== b), kept]);
    }
  }
  return sets;
}

const isSibling = (step: StepId | undefined) => step !== undefined && STEPS[step].group === 'sibling';
const ageOf = (step: StepId): Answer => (step === 'dai' || step === 'didi' ? 'older' : 'younger');

/** Older or younger, as answered or as the steps say: an elder brother's elder brother is older. */
function ageAt(chain: readonly StepId[], conditions: readonly Condition[], position: number): string | undefined {
  const asked = conditions.find(({ key }) => key === String(position));
  if (asked) return asked.value;
  const age = ageOf(chain[position]!);
  return !isSibling(chain[position - 1]) || ageAt(chain, conditions, position - 1) === age ? age : undefined;
}

/** The same people, whatever their ages. */
const ageless = (chain: readonly StepId[]) =>
  chain.map((step) => (isSibling(step) ? STEPS[step].gender : step)).join('.');

const seenKey = (chain: readonly StepId[], key: string, value: string | undefined) =>
  [ageless(chain), key, value].join('|');

/**
 * In a row of brothers and sisters only the last one's age matters, so every ending is told by that.
 * It turns each mix of elder and younger brothers into "if her husband is older than you".
 */
function byLastAge(found: readonly Ending[]): Ending[] {
  const seen = new Map(
    found.flatMap(({ relation, conditions }) =>
      conditions.map((c) => [seenKey(relation.chain, c.key, c.value), c] as const)
    )
  );
  return found.map((ending) => {
    const { chain } = ending.relation;
    let { conditions } = ending;
    chain.forEach((step, end) => {
      if (!isSibling(step) || isSibling(chain[end + 1])) return;
      const last = seen.get(seenKey(chain, String(end), ageAt(chain, conditions, end)));
      if (!last) return;
      let from = end;
      while (isSibling(chain[from - 1])) from--;
      const others = conditions.filter(({ key }) => key === 'me' || Number(key) < from || Number(key) > end);
      conditions = [...others, last];
    });
    return { ...ending, conditions };
  });
}

/** Relations a condition rules out by itself, so naming them too does no harm and reads shorter. */
function ruledOut(some: readonly Ending[], set: readonly Condition[], all: readonly Ending[]): Ending[] {
  const same = new Set(some.map(({ relation }) => ageless(relation.chain)));
  return all.filter(
    ({ relation: { chain } }) =>
      same.has(ageless(chain)) &&
      set.some(({ key, value }) => {
        if (key === 'me' || !isSibling(chain[Number(key)])) return false;
        const age = ageAt(chain, [], Number(key));
        return age !== undefined && age !== value;
      })
  );
}

const spokenKey = (term: Term) =>
  [term.devanagari, ...(term.address ?? []).map((word) => word.devanagari)].join();

/** The dictionary's name for a relation, when it has one. */
function listedAs(result: Result): string | undefined {
  if (result.kind !== 'resolved' || result.term.description) return undefined;
  const { relationLabel } = result.term;
  return relationLabel.charAt(0).toLowerCase() + relationLabel.slice(1);
}

/**
 * Groups every reading by its word. The dictionary's names are used when they tell the rows apart:
 * a nephew says kaka to one uncle and thulobuba to another, so "brother's son" is not enough there.
 */
function rowsFor(relations: readonly Relation[], about: Answered['about']): AskRow[] {
  const linesOf = (rows: AskRow[]) => rows.flatMap((row) => row.lines.map((line) => JSON.stringify(line)));
  const isClear = (rows: AskRow[]) => new Set(linesOf(rows)).size === linesOf(rows).length;
  const [full, short] = [false, true].map((isShort) => {
    const rows = makeRows(relations, about, true, isShort);
    return isClear(rows) ? rows : makeRows(relations, about, false, isShort);
  }) as [AskRow[], AskRow[]];
  return isClear(short) && linesOf(short).length < linesOf(full).length ? short : full;
}

function makeRows(
  relations: readonly Relation[],
  about: Answered['about'],
  useNames: boolean,
  isShort: boolean
): AskRow[] {
  const groups = new Map<string, { term: Term; found: Ending[] }>();
  for (const relation of relations) {
    const speakers: Gender[] = relation.speaker ? [relation.speaker] : ['m', 'f'];
    for (const speaker of speakers) {
      const me: Condition[] = relation.speaker
        ? []
        : [{ key: 'me', value: speaker, text: `you are a ${speaker === 'm' ? 'man' : 'woman'}` }];
      for (const ending of endings({ ...relation, speaker }, me)) {
        const { result } = ending;
        if (result.kind !== 'resolved') continue;
        const term =
          about === 'back' && result.callback.kind === 'resolved' ? result.callback.term : result.term;
        const key = spokenKey(term);
        const group = groups.get(key) ?? { term, found: [] };
        group.found.push(ending);
        groups.set(key, group);
      }
    }
  }

  const everyone = [...groups.values()].flatMap(({ found }) => found.map((ending) => ending.relation.pieces));
  if (isShort) {
    const told = byLastAge([...groups.values()].flatMap(({ found }) => found));
    for (const group of groups.values()) group.found = told.splice(0, group.found.length);
  }
  const all = [...groups.values()].flatMap(({ found }) => found);
  return [...groups.values()].map(({ term, found }) => {
    const byChain = new Map<string, Ending[]>();
    for (const ending of found) {
      const key = ending.relation.chain.join('.');
      byChain.set(key, [...(byChain.get(key) ?? []), ending]);
    }
    const byWhen = new Map<string, Ending[]>();
    for (const same of byChain.values()) {
      for (const set of merge(same.map((ending) => ending.conditions))) {
        const when = set.map((condition) => condition.text).join(' and ');
        const more = isShort ? ruledOut(same, set, all) : [];
        byWhen.set(when, [...(byWhen.get(when) ?? []), same[0]!, ...more]);
      }
    }
    const lines = [...byWhen].flatMap(([when, some]) => {
      const chains = describePieces(some.map((ending) => ending.relation.pieces), everyone);
      const labels = [...new Set(some.map(({ result }) => listedAs(result)))];
      // "Grandfather" beats "parent's father", but six kinds of cousin do not beat one line.
      const isBetter = useNames && everyone[0]!.length === 1 && !labels.includes(undefined) && labels.length <= chains.length;
      return (isBetter ? labels : chains).map((who) => ({
        who: who!,
        // "Elder brother, if older than you" says it twice.
        when: when === '' || (/^(older|younger) than you$/.test(when) && /^(elder|younger) \w+$/.test(who!)) ? undefined : when
      }));
    });

    const [first] = found;
    const asksWho = lines.some((line) => line.when?.includes('you are a'));
    const known = relations.find((r) => r.chain.join() === first!.relation.chain.join())?.speaker;
    return {
      term,
      lines,
      open: { ...first!.relation, speaker: known ?? (asksWho ? first!.relation.speaker : null) },
      result: first!.result as AskRow['result']
    };
  });
}

/** Husbands follow women and wives follow men, wherever the pieces of the chain came from. */
const makesSense = ({ chain, speaker }: Pick<Relation, 'chain' | 'speaker'>) =>
  chain.every((step, i) => {
    const from = genderAt(chain.slice(0, i), speaker);
    return STEPS[step].group !== 'spouse' || from === (step === 'shriman' ? 'f' : 'm');
  });

function unique(relations: readonly Relation[]): Relation[] {
  const some = relations.filter(makesSense);
  if (some.length === 0) throw new Unclear({ kind: 'no-fit' });
  return [...new Map(some.map((r) => [JSON.stringify([r.chain, r.speaker, r.answers]), r])).values()];
}

const personIn = (relations: readonly Relation[]) => sayPieces(relations[0]!.pieces);

/** What the person in a row calls you back. */
export const callBacksFor = (row: AskRow): AskRow[] => rowsFor([row.open], 'back');

function answer(relations: readonly Relation[], about: 'call' | 'back'): AskReply {
  const some = unique(relations);
  const rows = rowsFor(some, about);
  return rows.length === 0 ? { kind: 'self' } : { kind: 'answer', about, person: personIn(some), rows, relations: some };
}

/** "What does my son call my brother" is the chain from the son, back through you, to your brother. */
function answerForOther(
  callers: readonly Relation[],
  people: readonly Relation[],
  isTheirs: boolean
): AskReply {
  const all = callers.flatMap((caller) =>
    (caller.speaker ? [caller.speaker] : (['m', 'f'] as const)).flatMap((speaker) =>
      people
        .filter((person) => isTheirs || !person.speaker || person.speaker === speaker)
        .map((person) => {
          const chain = isTheirs ? person.chain : [...invertChain(caller.chain, speaker), ...person.chain];
          // Said from the caller's side, which nobody typed, so it is spelled out.
          return { chain, speaker: genderAt(caller.chain, speaker), answers: {}, pieces: [{ said: '', chain }] };
        })
    )
  );
  const short = all.filter(({ chain }) => chain.length <= MAX_STEPS);
  if (all.length > 0 && short.length === 0) return { kind: 'too-long' };
  const relations = unique(short);
  const rows = rowsFor(relations, 'theirs');
  if (rows.length === 0) return { kind: 'self' };
  const caller = personIn(callers);
  const person = personIn(people);
  return {
    kind: 'answer',
    about: 'theirs',
    caller,
    person: `${isTheirs ? 'their' : 'your'} ${person}`,
    rows,
    relations
  };
}

function hasKin(parts: readonly Part[]): boolean {
  return parts.some((part) => part.kind === 'kin');
}

/** He or she who speaks, in Nepali: the ending says it, so no word for calling is needed. */
const USLE = /(^|\s)(us|un|uni|uha|uhan|waha|wahan|tes|tyes|yes|yin|tin)le(?=\s|$|\?)|(उस|उन|उहाँ|त्यस|यस)ले/i;

function askOne(
  parts: readonly Part[],
  speaker: Gender | null,
  stated: Gender | null,
  context: readonly Relation[],
  question: string
): AskReply {
  const who = stated ?? speaker;
  const has = (kind: Part['kind']) => parts.some((part) => part.kind === kind);
  const kin = parts.filter((part): part is Kin => part.kind === 'kin');

  if (kin.length === 0) {
    // "What does she call me?", "uslai ke bhanne" and "and if I am a woman?" are about whoever came before.
    const isBack =
      /\bam i\b/i.test(question) ||
      (has('me') && !/\b(is|was)\b/i.test(question)) ||
      (has('they') && !has('them') && (has('call') || USLE.test(question)));
    if (isBack || has('they') || has('them') || has('their') || stated) {
      if (context.length > 0) {
        return answer(context.map((r) => ({ ...r, speaker: stated ?? r.speaker ?? speaker })), isBack ? 'back' : 'call');
      }
      if (has('they') || has('them') || has('their')) return { kind: 'who' };
    }
    const unknown = parts.flatMap((part) => (part.kind === 'unknown' ? [part.text] : []));
    const outside = unknown.find(isOutside);
    if (outside) return { kind: 'outside', word: outside };
    if (unknown.length > 1) return { kind: 'off-topic' };
    return unknown.length === 1 ? { kind: 'unknown', word: unknown[0]! } : { kind: 'empty' };
  }

  // Nepali marks the one who speaks with le: "mama le malai ke bhanchha".
  const subject = parts.findIndex((part) => part.kind === 'kin' && part.role === 'subject');
  const verb = parts.findIndex((part) => part.kind === 'call');
  const helper = parts.findIndex((part) => part.kind === 'do');
  let caller: readonly Part[] = [];
  let rest = parts;
  if (subject !== -1) {
    caller = parts.slice(0, subject + 1);
    rest = parts.slice(subject + 1);
  } else if (verb !== -1 && hasKin(parts.slice(Math.max(0, helper), verb))) {
    caller = parts.slice(Math.max(0, helper), verb);
    rest = parts.slice(verb + 1);
  }

  const read = (some: readonly Part[]) => readPerson(some, who, context);
  // "What does he call my brother" is asked about whoever came before.
  const they = parts.findIndex((part, i) => part.kind === 'they' && parts[i + 1]?.kind === 'call');
  const usle = parts.findIndex((part) => part.kind === 'they' && USLE.test(question));
  const speaks = they !== -1 ? they : usle;
  if (speaks !== -1 && !has('me')) {
    if (context.length === 0) return { kind: 'who' };
    const other = parts.slice(speaks + 1);
    if (hasKin(other)) return answerForOther(context, read(other.filter((p) => p.kind !== 'their')), has('their'));
  }
  if (caller.length > 0 && hasKin(rest)) {
    // "What does my sister call her husband": her is the sister, so his place is counted from her.
    const from = read(caller);
    const isTheirs = rest.some((part) => part.kind === 'their');
    if (!isTheirs) return answerForOther(from, read(rest), false);
    const sister = genderAt(from[0]!.chain, from[0]!.speaker);
    return answerForOther(from, readPerson(rest.filter((p) => p.kind !== 'their'), sister, []), true);
  }
  const person = read(caller.length > 0 ? caller : parts.filter((part) => part.kind !== 'me'));
  return answer(person, has('me') ? 'back' : 'call');
}

/** "Who calls me mama?" is everyone whose own way to you is a mama. */
function answerWho(kin: Kin, speaker: Gender | null): AskReply {
  const said = kin.roman ?? kin.name ?? '';
  const all = deepen(kin.meanings, kin.great).flatMap((meaning) =>
    (['m', 'f'] as const)
      .filter((caller) => !meaning.speaker || meaning.speaker === caller)
      .filter((caller) => makesSense({ chain: meaning.chain, speaker: caller }))
      .map((caller) => {
        const chain = invertChain(meaning.chain, caller);
        return { chain, speaker: genderAt(meaning.chain, caller), answers: {}, pieces: [{ said: '', chain }] };
      })
  );
  // Nobody calls a man phupu.
  const fits = all.filter((one) => !speaker || one.speaker === speaker);
  if (fits.length === 0) return { kind: 'nobody', word: said, speaker: speaker! };
  const relations = unique(fits);
  return { kind: 'answer', about: 'who', person: said, rows: rowsFor(relations, 'who'), relations };
}

/** Small talk, unless the message also asks about someone. "Hello uncle" only greets. */
function smallTalk(question: string): Topic | undefined {
  const found = readTopic(question);
  if (!found) return undefined;
  // "K" is ok on its own, and what in "usle k bhanchha".
  if (found.topic === 'fine' && found.rest.trim() !== '' && readTopic(found.rest)?.topic !== 'fine') return undefined;
  const parts = readQuestion(found.rest);
  const kin = parts.filter((part) => part.kind === 'kin').length;
  const asks = parts.some(({ kind }) => kind === 'call' || kind === 'their' || (kind === 'my' && kin > 0));
  const mayName = ['hello', 'how', 'thanks', 'bye'].includes(found.topic);
  const isOther = parts.some((part) => part.kind === 'unknown' && isOutside(part.text));
  return asks || isOther || kin > (mayName ? 1 : 0) ? undefined : found.topic;
}

/**
 * Answers a question typed in English, Nepali or Nepali in English letters. Everything comes from
 * the words in terms.ts and the rules in resolve.ts. `context` is who the last question was about.
 */
export function ask(
  question: string,
  speaker: Gender | null,
  context: readonly Relation[] = []
): AskReply[] {
  const topic = smallTalk(question);
  if (topic) return [{ kind: 'chat', topic }];
  const { speaker: stated, rest: asked } = readSpeaker(question);
  const { road, rest } = readRoad(asked);
  const parts = readQuestion(rest);
  const wordFor = parts.filter((part): part is Kin => part.kind === 'kin');
  const me = parts.findIndex((part) => part.kind === 'me');
  if (/\bwho\b|\bkasle\b|कसले/i.test(rest) && me !== -1 && wordFor.length === 1 && !parts.some(({ kind }) => kind === 'my')) {
    return [answerWho(wordFor[0]!, stated ?? speaker)];
  }
  // "My uncle and his wife" are two people.
  const questions: Part[][] = [[]];
  for (const part of parts) {
    if (part.kind === 'and' && hasKin(questions.at(-1)!)) questions.push([]);
    else questions.at(-1)!.push(part);
  }
  const both = questions.filter((some, i) => i === 0 || hasKin(some));

  let before = context;
  return both.map((some) => {
    try {
      const reply = askOne(some, speaker, stated, before, rest);
      if (reply.kind === 'answer' && (reply.about === 'call' || reply.about === 'back')) before = reply.relations;
      return road && reply.kind === 'answer' ? { ...reply, road } : reply;
    } catch (error) {
      if (error instanceof Unclear) {
        const { reply } = error;
        return reply.kind === 'unknown' && isOutside(reply.word) ? { kind: 'outside', word: reply.word } : reply;
      }
      throw error;
    }
  });
}
