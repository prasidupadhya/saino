import { siblingStep } from './cousins.ts';
import { findCousin, findTerm } from './lookup.ts';
import { pathOf, simplify, stepsOf, type Link } from './simplify.ts';
import { describeChain, genderAt, invertChain, STEPS } from './steps.ts';
import type {
  Answers,
  CallBack,
  Gender,
  PersonQuestion,
  Question,
  Result,
  StepId,
  Term
} from './types.ts';
import { phraseFor, workOut, type Rule } from './workOut.ts';

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function askCousinAge(lead: readonly StepId[], links: readonly Link[], end: number): PersonQuestion {
  const { step, position } = links[end - 1]!;
  const before = [...lead, ...pathOf(links.slice(0, end - 3))];
  const isWholeChain = lead.length === 0 && links.length === 3;
  const who = isWholeChain
    ? 'this cousin'
    : `your ${describeChain([...lead, ...pathOf(links.slice(0, end))])}`;
  const than = before.length === 0 ? 'you' : `your ${describeChain(before)}`;
  return {
    kind: 'person',
    position,
    prompt: `Is ${who} older or younger than ${than}?`,
    options: (['older', 'younger'] as const).map((value) => ({
      value,
      label: isWholeChain ? `${upperFirst(value)} than me` : upperFirst(value),
      nepaliHint: isWholeChain ? STEPS[siblingStep(STEPS[step].gender, value)].devanagari : undefined
    }))
  };
}

const NOT_LISTED =
  'No source we checked lists this exact relation, so we worked it out. Your family may say something else.';

/** Why each rule holds, and who says so. */
function explain(rule: Rule, base: Term, lead: StepId | undefined): { because: string; note: string } {
  const like = `the word for your ${lowerFirst(base.relationLabel)}`;
  switch (rule) {
    case 'cousin':
      return {
        because: `Nepali treats cousins like brothers and sisters, even distant ones, so this person takes ${like}`,
        note: 'Worked out from the rule that cousins use sibling words (Nepalgo, Bamsawali), not listed directly in our references.'
      };
    case 'spouse-side':
      return {
        because: `This is your ${lead === 'shriman' ? 'husband’s' : 'wife’s'} relative, so you use the word ${lead === 'shriman' ? 'he' : 'she'} uses`,
        note: `${NOT_LISTED} Gautam says it is always safe to use the title your husband or wife uses.`
      };
    case 'sibling-in-law':
      return {
        because: `Nepali has no word of its own for the family your brother, sister or other relative married into, so this person takes ${like}`,
        note: NOT_LISTED
      };
    case 'child-in-law':
      return {
        because: `The brothers and sisters of someone who marries into your family count with the younger ones, so this person takes ${like}`,
        note: NOT_LISTED
      };
    case 'two-families':
      return {
        because: 'A marriage makes the elders of the two families samdhi and samdhini to each other, so you say',
        note: `${NOT_LISTED} Our sources only name your child’s father-in-law and mother-in-law this way.`
      };
    case 'elders-siblings':
      return {
        because: `Someone as old as your ${lowerFirst(base.relationLabel)} takes the same word`,
        note: NOT_LISTED
      };
    case 'siblings-grandchildren':
      return {
        because: `You are an elder to your brother’s or sister’s family too, so this person takes ${like}`,
        note: NOT_LISTED
      };
    case 'younger-spouse':
      return {
        because: 'The husband of anyone younger in your family is your jwain, and the wife is your buhari, so you say',
        note: `${NOT_LISTED} Gautam says the husbands of all younger family members are called jwain.`
      };
    case 'far-away':
      return {
        because: 'We found no separate word for one this far away, so you say',
        note: NOT_LISTED
      };
  }
}

/** The word of a listed relation, given to someone nobody lists, and said to be our own work. */
function workedOut(
  base: Term,
  path: readonly StepId[],
  speaker: Gender | null,
  rules: readonly Rule[]
): Term {
  // A cousin counted as a sibling is the smallest step, so any other rule explains more.
  const rule = rules.filter((r) => r !== 'cousin').at(-1) ?? 'cousin';
  const { because, note } = explain(rule, base, path[0]);
  return {
    ...base,
    relationLabel: upperFirst(describeChain(path)),
    // Nobody says all six steps of an ancestor out loud.
    description: rule === 'far-away' ? undefined : phraseFor(path, speaker),
    reason: `${because}: ${base.roman}.`,
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: [note, base.reviewNote].filter(Boolean).join(' ')
  };
}

/** Looks a short chain up for a man, a woman, or both when nobody has said who is asking. */
function lookUp(chain: StepId[], speaker: Gender | null): Term | 'ask-speaker' | undefined {
  if (speaker) return findTerm(chain, speaker);
  const man = findTerm(chain, 'm');
  const woman = findTerm(chain, 'f');
  return man === woman ? man : 'ask-speaker';
}

function askSpeaker(chain: StepId[]): Question {
  const man = findTerm(chain, 'm');
  const woman = findTerm(chain, 'f');
  return {
    kind: 'speaker',
    prompt: 'Are you a man or a woman?',
    detail:
      man && woman
        ? `A man says ${man.roman} for this person, while a woman says ${woman.roman}.`
        : 'The word for this person depends on it.'
  };
}

type Age = 'older' | 'younger';

/** The age of a cousin, kept by where the two people stand in the chain. */
type Ages = Map<string, Age>;

type Found =
  | { kind: 'question'; question: Question }
  | { kind: 'word'; term: Term; rules: Rule[] };

/** Finds the word for a chain with no loops, asking `ageOf` whenever it meets a cousin. */
function findWord(
  start: readonly Link[],
  speaker: Gender | null,
  ageOf: (from: number, to: number, question: PersonQuestion) => Age | undefined
): Found {
  let links = [...start];
  let who = speaker;
  let lead: StepId[] = [];
  const rules: Rule[] = [];

  // Every pass makes the chain shorter or gives it a listed shape, see workOut.
  for (;;) {
    const steps = stepsOf(links);
    const term = lookUp(steps, who);
    if (term === 'ask-speaker') return { kind: 'question', question: askSpeaker(steps) };
    if (term) return { kind: 'word', term, rules };

    // The first cousin in the chain counts as a brother or sister.
    const first = steps.findIndex((_, i) => findCousin(steps.slice(i, i + 3)));
    if (first !== -1) {
      const end = first + 3;
      const cousin = links.slice(first, end);
      const question = askCousinAge(lead, links, end);
      const sizeOf = (some: Link[]) => some.reduce((sum, link) => sum + link.size, 0);
      const from = lead.length + sizeOf(links.slice(0, first));
      const age = ageOf(from, from + sizeOf(cousin), question);
      if (!age) return { kind: 'question', question };
      if (pathOf(start).length === 3) {
        return { kind: 'word', term: findCousin(steps)![age], rules };
      }
      const { step, position } = cousin[2]!;
      const sibling = siblingStep(STEPS[step].gender, age);
      links = [
        ...links.slice(0, first),
        { step: sibling, position, path: pathOf(cousin), size: sizeOf(cousin) },
        ...links.slice(end)
      ];
      rules.push('cousin');
      continue;
    }

    // Your husband's or wife's relative: ask what they would say.
    const { step } = links[0]!;
    if (STEPS[step].group === 'spouse') {
      lead = [step];
      who = STEPS[step].gender;
      links = links.slice(1);
      rules.push('spouse-side');
      continue;
    }

    const next = workOut(links);
    links = next.links;
    rules.push(next.rule);
  }
}

function resolveOnce(chain: readonly StepId[], speaker: Gender | null, answers: Answers): Result {
  if (chain.length === 0) return { kind: 'empty' };
  const simple = simplify(chain, speaker, answers);
  if (simple.kind === 'question') return simple;
  const { links, answered } = simple;
  if (links.length === 0) return { kind: 'self', answered };

  const ages: Ages = new Map();
  const word = findWord(links, speaker, (from, to, question) => {
    const age = answers[question.position];
    if (age !== 'older' && age !== 'younger') return undefined;
    answered.push(question);
    ages.set(`${from}-${to}`, age);
    return age;
  });
  if (word.kind === 'question') return word;

  const path = pathOf(links);
  const dress = ({ term, rules }: { term: Term; rules: Rule[] }, from: StepId[], who: Gender | null) =>
    rules.length > 0 ? workedOut(term, from, who, rules) : term;
  const resolved = (callback: CallBack): Result => ({
    kind: 'resolved',
    term: dress(word, path, speaker),
    chain: path,
    callback,
    answered
  });
  if (!speaker) return resolved({ kind: 'needs-speaker' });

  // The same people from the other end, so whoever is older here is the younger one there.
  const other = genderAt(path, speaker);
  const inverse = invertChain(path, speaker);
  const steps = invertChain(stepsOf(links), speaker);
  const back = findWord(
    steps.map((step, position) => ({
      step,
      position,
      path: steps.length === path.length ? [step] : position === 0 ? inverse : [],
      size: 1
    })),
    other,
    (from, to) => (ages.get(`${steps.length - to}-${steps.length - from}`) === 'older' ? 'younger' : 'older')
  );
  if (back.kind === 'question') throw new Error(`No call-back for ${path.join('.')}`);
  return resolved({ kind: 'resolved', term: dress(back, inverse, other) });
}

/** Everything that could still be shown from here, so two answers can be compared. */
function outlook(chain: readonly StepId[], speaker: Gender | null, answers: Answers): string {
  const result = resolveOnce(chain, speaker, answers);
  switch (result.kind) {
    case 'resolved': {
      const { term, callback } = result;
      const back =
        callback.kind === 'resolved'
          ? `${callback.term.devanagari}:${callback.term.description?.devanagari ?? ''}`
          : callback.kind;
      return `${term.devanagari}|${term.description?.devanagari ?? ''}|${term.relationLabel}|${back}`;
    }
    case 'question': {
      const { question } = result;
      if (question.kind === 'speaker') return 'speaker';
      const { position, options } = question;
      return `${position}{${options
        .map(({ value }) => outlook(chain, speaker, { ...answers, [position]: value }))
        .join(';')}}`;
    }
    case 'empty':
    case 'self':
      return result.kind;
  }
}

/** "Her elder sister" and "her younger sister" become "her sister" when both lead to the same place. */
function mergeAges(
  question: PersonQuestion,
  chain: readonly StepId[],
  speaker: Gender | null,
  answers: Answers
): PersonQuestion {
  const { position, options } = question;
  const [same, older, younger] = options;
  if (!same || !older || !younger) return question;
  const [ifOlder, ifYounger] = [older, younger].map(({ value }) =>
    outlook(chain, speaker, { ...answers, [position]: value })
  );
  if (ifOlder !== ifYounger) return question;
  // Keeps the one already picked, so it still shows as pressed.
  const { value } = answers[position] === 'younger' ? younger : older;
  return { ...question, options: [same, { value, label: older.label.replace('Elder ', 'A ') }] };
}

/** Finds the word for a chain. A question whose every answer leads to the same word is skipped. */
export function resolveRelation(
  chain: readonly StepId[],
  speaker: Gender | null,
  answers: Answers = {}
): Result {
  const result = resolveOnce(chain, speaker, answers);
  if (result.kind === 'resolved' || result.kind === 'self') {
    const answered = result.answered.map((q) => mergeAges(q, chain, speaker, answers));
    return { ...result, answered };
  }
  if (result.kind !== 'question' || result.question.kind === 'speaker') return result;

  const { question } = result;
  const { position, options } = question;
  const outlooks = options.map(({ value }) =>
    outlook(chain, speaker, { ...answers, [position]: value })
  );
  if (new Set(outlooks).size > 1) {
    return { kind: 'question', question: mergeAges(question, chain, speaker, answers) };
  }
  const first = resolveRelation(chain, speaker, { ...answers, [position]: options[0]!.value });
  return first.kind === 'resolved'
    ? { ...first, answered: first.answered.filter((q) => q.position !== position) }
    : first;
}
